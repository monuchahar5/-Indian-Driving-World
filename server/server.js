import 'dotenv/config';
import express from 'express';
import http from 'node:http';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import admin from 'firebase-admin';
import Razorpay from 'razorpay';
import crypto from 'node:crypto';

const required=['FIREBASE_SERVICE_ACCOUNT_JSON','RAZORPAY_KEY_ID','RAZORPAY_KEY_SECRET','RAZORPAY_WEBHOOK_SECRET'];
const missing=required.filter(k=>!process.env[k]);
let db=null,razorpay=null;
if(process.env.FIREBASE_SERVICE_ACCOUNT_JSON){admin.initializeApp({credential:admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON))});db=admin.firestore();}
if(process.env.RAZORPAY_KEY_ID&&process.env.RAZORPAY_KEY_SECRET)razorpay=new Razorpay({key_id:process.env.RAZORPAY_KEY_ID,key_secret:process.env.RAZORPAY_KEY_SECRET});
const app=express(),server=http.createServer(app);
const allowed=(process.env.CLIENT_ORIGIN||'').split(',').map(x=>x.trim()).filter(Boolean);
app.use(helmet());
app.use(cors({origin:(origin,cb)=>!origin||!allowed.length||allowed.includes(origin)?cb(null,true):cb(new Error('Origin not allowed')),credentials:true}));
app.use('/api/payments/webhook',express.raw({type:'application/json'}));
app.use(express.json({limit:'32kb'}));
app.use('/api/',rateLimit({windowMs:60000,limit:60,standardHeaders:true,legacyHeaders:false}));
const io=new Server(server,{cors:{origin:allowed.length?allowed:false,methods:['GET','POST']}});
const rooms=new Map(),socketRooms=new Map();
async function auth(req,res,next){try{if(!admin.apps.length)throw Error('Firebase not configured');const h=req.headers.authorization||'';if(!h.startsWith('Bearer '))return res.status(401).json({error:'Sign in required'});req.user=await admin.auth().verifyIdToken(h.slice(7));next()}catch{return res.status(401).json({error:'Invalid or missing login token'})}}
app.get('/health',(_,res)=>res.json({ok:true,service:'Indian Driving World API',firebase:!!db,multiplayer:'socket.io',payments:!!razorpay,missingConfiguration:missing}));
app.get('/api/profile',auth,async(req,res)=>{if(!db)return res.status(503).json({error:'Database not configured'});const ref=db.collection('players').doc(req.user.uid);let snap=await ref.get();if(!snap.exists){await ref.set({displayName:req.user.name||'Driver',coins:500,xp:0,createdAt:admin.firestore.FieldValue.serverTimestamp()});snap=await ref.get()}res.json({uid:req.user.uid,...snap.data()})});
app.post('/api/payments/order',auth,async(req,res)=>{try{if(!razorpay||!db)return res.status(503).json({error:'Payments are not configured'});const packs={coins_500:{coins:500,paise:4900},coins_1200:{coins:1200,paise:9900},coins_3000:{coins:3000,paise:19900}};const pack=packs[req.body.packId];if(!pack)return res.status(400).json({error:'Unknown coin pack'});const order=await razorpay.orders.create({amount:pack.paise,currency:'INR',receipt:crypto.randomUUID(),notes:{uid:req.user.uid,packId:req.body.packId,coins:String(pack.coins)}});await db.collection('paymentOrders').doc(order.id).set({uid:req.user.uid,coins:pack.coins,amount:pack.paise,status:'created',createdAt:admin.firestore.FieldValue.serverTimestamp()});res.json({orderId:order.id,amount:order.amount,currency:order.currency,keyId:process.env.RAZORPAY_KEY_ID})}catch{return res.status(500).json({error:'Could not create payment order'})}});
app.post('/api/payments/verify',auth,async(req,res)=>{try{if(!db||!process.env.RAZORPAY_KEY_SECRET)return res.status(503).json({error:'Payments are not configured'});const {razorpay_order_id,razorpay_payment_id,razorpay_signature}=req.body;const expected=crypto.createHmac('sha256',process.env.RAZORPAY_KEY_SECRET).update(razorpay_order_id+'|'+razorpay_payment_id).digest('hex');const a=Buffer.from(expected),b=Buffer.from(razorpay_signature||'');if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return res.status(400).json({error:'Payment signature invalid'});const orderRef=db.collection('paymentOrders').doc(razorpay_order_id);await db.runTransaction(async tx=>{const snap=await tx.get(orderRef);if(!snap.exists||snap.data().uid!==req.user.uid)throw Error('Order not found');if(snap.data().status==='paid')return;tx.set(db.collection('players').doc(req.user.uid),{coins:admin.firestore.FieldValue.increment(snap.data().coins)},{merge:true});tx.update(orderRef,{status:'paid',paymentId:razorpay_payment_id,paidAt:admin.firestore.FieldValue.serverTimestamp()})});res.json({verified:true})}catch{return res.status(400).json({error:'Payment verification failed'})}});
app.post('/api/payments/webhook',async(req,res)=>{try{const sig=req.headers['x-razorpay-signature'],secret=process.env.RAZORPAY_WEBHOOK_SECRET;if(!secret||!db)return res.status(503).send('Webhook not configured');const expected=crypto.createHmac('sha256',secret).update(req.body).digest('hex');if(!sig||sig!==expected)return res.status(400).send('Invalid signature');const event=JSON.parse(req.body.toString());if(event.event==='payment.captured'){const payment=event.payload.payment.entity,ref=db.collection('paymentOrders').doc(payment.order_id);await db.runTransaction(async tx=>{const snap=await tx.get(ref);if(!snap.exists||snap.data().status==='paid')return;tx.set(db.collection('players').doc(snap.data().uid),{coins:admin.firestore.FieldValue.increment(snap.data().coins)},{merge:true});tx.update(ref,{status:'paid',paymentId:payment.id,paidAt:admin.firestore.FieldValue.serverTimestamp()})})}res.json({received:true})}catch{return res.status(400).send('Webhook failed')}});
io.use(async(socket,next)=>{try{if(!admin.apps.length)throw Error();socket.user=await admin.auth().verifyIdToken(socket.handshake.auth?.token||'');next()}catch{next(new Error('Authentication required'))}});
io.on('connection',socket=>{
 socket.on('room:join',({roomId}={})=>{if(typeof roomId!=='string'||!/^[a-zA-Z0-9_-]{3,24}$/.test(roomId))return;let room=rooms.get(roomId);if(!room){room={players:new Map()};rooms.set(roomId,room)}if(room.players.size>=8)return socket.emit('room:error','Room full');room.players.set(socket.id,{uid:socket.user.uid,name:String(socket.user.name||'Driver').slice(0,20),x:0,y:0,z:0,heading:0,vehicle:'hatch'});socketRooms.set(socket.id,roomId);socket.join(roomId);io.to(roomId).emit('room:players',[...room.players.entries()].map(([id,p])=>({id,...p})))});
 socket.on('player:state',state=>{const roomId=socketRooms.get(socket.id),room=rooms.get(roomId);if(!room||!state||![state.x,state.y,state.z,state.heading].every(Number.isFinite))return;const p=room.players.get(socket.id);if(!p)return;Object.assign(p,{x:Math.max(-5000,Math.min(5000,state.x)),y:Math.max(-20,Math.min(200,state.y)),z:Math.max(-5000,Math.min(5000,state.z)),heading:state.heading,vehicle:String(state.vehicle||'hatch').slice(0,20)});socket.to(roomId).volatile.emit('player:moved',{id:socket.id,...p})});
 socket.on('disconnect',()=>{const id=socketRooms.get(socket.id),room=rooms.get(id);if(room){room.players.delete(socket.id);io.to(id).emit('room:left',socket.id);if(!room.players.size)rooms.delete(id)}socketRooms.delete(socket.id)});
});
server.listen(Number(process.env.PORT||3000),()=>console.log('IDW API listening'));
