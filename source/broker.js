const {Aedes}=require('aedes'),http=require('http'),{WebSocketServer,createWebSocketStream}=require('ws');
exports.start=async(port)=>{const a=Aedes.createBroker?await Aedes.createBroker():new Aedes();const log=[];a.on('publish',(p,c)=>{if(c)log.push(p)});const s=http.createServer(),w=new WebSocketServer({server:s});w.on('connection',(c,q)=>{const d=createWebSocketStream(c);d.on('error',()=>{});a.handle(d,q)});await new Promise(r=>s.listen(port,r));
return{log,stop:()=>{w.clients.forEach(c=>c.terminate());s.close();}}};
