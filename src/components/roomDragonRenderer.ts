import { ROOM_DRAGON_COVERS,roomDragonPose,type RoomDragonFlight } from "@/lib/roomDragon";

// Only the dragon's pixels are erased by occluders. Never repaint background,
// foliage, other sprites or firelight over the existing canvas.
const TILE=112;
export function createRoomDragonRenderer(){
  const layer=document.createElement("canvas");layer.width=layer.height=TILE;
  const tile=layer.getContext("2d");
  return function draw(ctx:CanvasRenderingContext2D,flight:RoomDragonFlight,elapsed:number,sprite:HTMLImageElement|null){
    const pose=roomDragonPose(flight,elapsed);
    if(!tile||!pose||pose.alpha<=0||!sprite?.naturalWidth)return;
    const {x,y,alpha,size,facing,bank,covers,frame}=pose;
    const left=Math.round(x-TILE/2),top=Math.round(y-TILE/2);
    tile.clearRect(0,0,TILE,TILE);
    const fw=sprite.naturalWidth/4,fh=sprite.naturalHeight/2;
    tile.save();tile.globalAlpha=alpha;tile.translate(x-left,y-top);tile.scale(facing,1);tile.rotate(bank*facing);
    tile.drawImage(sprite,(frame%4)*fw,Math.floor(frame/4)*fh,fw,fh,-size/2,-size/2,size,size);tile.restore();
    tile.save();tile.globalCompositeOperation="destination-out";tile.fillStyle="#000";
    for(const id of covers){
      const shape=ROOM_DRAGON_COVERS[id];if(!shape)continue;
      tile.beginPath();shape.forEach(([px,py],i)=>i?tile.lineTo(px-left,py-top):tile.moveTo(px-left,py-top));tile.closePath();tile.fill();
    }
    tile.restore();ctx.drawImage(layer,left,top);
  };
}
