import 'dotenv/config';
import express from 'express';
import http from 'node:http';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import admin from 'firebase-admin';
import { Server } from 'socket.io';

const required=['FIREBASE_SERVICE_ACCOUNT_JSON'];
const missing=required.filter(k=>!process.env[k]);
let db=null;
if(process.env.FIREBASE_SERVICE_ACCOUNT_JSON){admin.initializeApp({credential:admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON))});db=admin.firestore();}
const app=express(),server=http.createServer(app);
const allowed=(process.env.CLIENT_ORIGIN||'').split(',').map(x=>x.trim()).filter(Boolean);
app.use(helmet());
app.use(cors({origin:(origin,cb)=>!origin||!allowed.length||allowed.includes(origin)?cb(null,true):cb(new Error('Origin not allowed')),credentials:true}));
app.use(express.json({limit:'32kb'}));
app.use('/api/',rateLimit({windowMs:60000,limit:60,standardHeaders:true,legacyHeaders:false}));
const io=new Server(server,{cors:{origin:allowed.length?allowed:false,methods:['GET','POST']}});
const rooms=new Map(),socketRooms=new Map();
async function auth(req,res,next){try{if(!admin.apps.length)throw Error('Firebase not configured');const h=req.headers.authorization||'';if(!h.startsWith('Bearer '))return res.status(401).json({error:'Sign in required'});req.user=await admin.auth().verifyIdToken(h.slice(7));next()}catch{return res.status(401).json({error:'Invalid or missing login token'})}}
app.get('/health',(_,res)=>res.json({ok:true,service:'Indian Driving World API',firebase:!!db,multiplayer:'socket.io',payments:false,missingConfiguration:missing}));
app.get('/api/profile',auth,async(req,res)=>{if(!db)return res.status(503).json({error:'Database not configured'});const ref=db.collection('players').doc(req.user.uid);let snap=await ref.get();if(!snap.exists){await ref.set({displayName:req.user.name||'Driver',coins:500,xp:0,owned:['hatch'],selected:'hatch',engine:1,handling:1,paint:{},createdAt:admin.firestore.FieldValue.serverTimestamp()});snap=await ref.get()}res.json({uid:req.user.uid,...snap.data()})});
app.put('/api/profile',auth,async(req,res)=>{try{if(!db)return res.status(503).json({error:'Database not configured'});const b=req.body||{},valid=['hatch','sedan','suv','sport','bike','scooter','jeep'];const safe={coins:Math.max(0,Math.min(10000000,Math.floor(Number(b.coins)||0))),xp:Math.max(0,Math.min(100000000,Math.floor(Number(b.xp)||0))),owned:Array.isArray(b.owned)?b.owned.filter(x=>valid.includes(x)).slice(0,7):['hatch'],selected:valid.includes(b.selected)?b.selected:'hatch',engine:Math.max(1,Math.min(20,Math.floor(Number(b.engine)||1))),handling:Math.max(1,Math.min(20,Math.floor(Number(b.handling)||1))),paint:b.paint&&typeof b.paint==='object'?Object.fromEntries(Object.entries(b.paint).filter(([k,v])=>valid.includes(k)&&Number.isInteger(v)).slice(0,7)):{},updatedAt:admin.firestore.FieldValue.serverTimestamp()};if(!safe.owned.includes('hatch'))safe.owned.unshift('hatch');if(!safe.owned.includes(safe.selected))safe.selected='hatch';await db.collection('players').doc(req.user.uid).set(safe,{merge:true});res.json({ok:true})}catch{res.status(500).json({error:'Could not save profile'})}});
io.use(async(socket,next)=>{try{if(!admin.apps.length)throw Error();socket.user=await admin.auth().verifyIdToken(socket.handshake.auth?.token||'');next()}catch{next(new Error('Authentication required'))}});
io.on('connection',socket=>{
 const leaveRoom=()=>{const id=socketRooms.get(socket.id),room=rooms.get(id);if(room){room.players.delete(socket.id);io.to(id).emit('room:left',socket.id);if(!room.players.size)rooms.delete(id)}if(id)socket.leave(id);socketRooms.delete(socket.id)};
 socket.on('room:join',({roomId}={})=>{if(typeof roomId!=='string'||!/^[a-zA-Z0-9_-]{3,24}$/.test(roomId))return socket.emit('room:error','Invalid room code');if(socketRooms.get(socket.id)===roomId){const same=rooms.get(roomId);if(same)socket.emit('room:players',[...same.players.entries()].map(([id,p])=>({id,...p})));return}leaveRoom();let room=rooms.get(roomId);if(!room){room={players:new Map()};rooms.set(roomId,room)}if(room.players.size>=8)return socket.emit('room:error','Room full');room.players.set(socket.id,{uid:socket.user.uid,name:String(socket.user.name||'Driver').slice(0,20),x:0,y:0,z:0,heading:0,vehicle:'hatch'});socketRooms.set(socket.id,roomId);socket.join(roomId);io.to(roomId).emit('room:players',[...room.players.entries()].map(([id,p])=>({id,...p})))});
 socket.on('room:leave',leaveRoom);
 socket.on('player:state',state=>{const roomId=socketRooms.get(socket.id),room=rooms.get(roomId);if(!room||!state||![state.x,state.y,state.z,state.heading].every(Number.isFinite))return;const now=Date.now();if(now-(socket.data.lastStateAt||0)<50)return;socket.data.lastStateAt=now;const p=room.players.get(socket.id);if(!p)return;Object.assign(p,{x:Math.max(-5000,Math.min(5000,state.x)),y:Math.max(-20,Math.min(200,state.y)),z:Math.max(-5000,Math.min(5000,state.z)),heading:state.heading,vehicle:String(state.vehicle||'hatch').slice(0,20)});socket.to(roomId).volatile.emit('player:moved',{id:socket.id,...p})});
 socket.on('disconnect',leaveRoom);
});
server.listen(Number(process.env.PORT||3000),()=>console.log('IDW API listening'));
