import * as T from 'three';
import {wood,vinyl,art,prints} from './surfaces.mjs';
import {block} from './layout.mjs';
const pi=Math.PI;
const chrome=0xafafa2;
export function vanity({group,box,cyl,ball,rod,shape,paper}){
  // The far wall is parallel to the street-to-pool axis, with sinks facing the door.
  for(const [d,dir] of [[.13,1],[1.95,-1]]){
    box(3.694,.902,d,2.898,1.804,.038,0xbcbba2,vinyl);
    box(3.694,2.436,d,2.898,1.27,.038,0x36533e,vinyl);
    box(3.694,1.816,d,2.899,.036,.067,0x71583e);
    for(let i=0;i<14;i++)box(2.423+.198*i,.902,d+dir*.023,.005,1.804,.004,0x8c8068,null);
    for(let i=1;i<9;i++)box(3.694,.2*i,d+dir*.023,2.898,.005,.004,0x8c8068,null);
  }
  group(5.16,1.04,-pi/2,()=>{
    box(0,1.296,-.124,1.83,1.048,.039,0xd7ceae,vinyl);
    box(0,2.417,-.124,1.83,1.23,.039,0x334c35,vinyl);
    box(0,1.814,-.149,1.83,.036,.041,0x756241);
    for(let j=0;j<9;j++)box((j-4)*.219,1.322,-.147,.004,.95,.004,0x978877,null);
    for(let i=0;i<5;i++)box(0,.87+.194*i,-.147,1.83,.004,.004,0xa79c84,null);
    group(-.16,0,0,()=>{
    box(.206,.409,-.308,1.454,.818,.477,0x725439);
    box(.206,.066,-.31,1.437,.132,.51,0x4f3924);
    for(let i=0;i<5;i++){
      const u=(i-2)*.28+.206;
      if(i===2){
        for(let j=0;j<4;j++){
          box(u,.216+j*.162,-.565,.26,.146,.042,0x976e49,wood,.009);
          rod([u-.046,.25+j*.162,-.596],[u+.046,.25+j*.162,-.596],.008,chrome);
        }
        continue;
      }
      box(u,.46,-.563,.266,.624,.044,0x956a3f,wood,.01);
      box(u,.44,-.589,.202,.516,.019,0x473420,wood,.009);
      box(u,.44,-.596,.169,.49,.02,0x805e38,wood,.009);
      ball(u+(i%3===0?.089:-.089),.673,-.615,.015,chrome);
    }
    box(.206,.856,-.344,1.51,.085,.612,0xf3eedd,null,.016);
    box(.206,.922,-.16,1.51,.131,.043,0xf4eedc,null,.008);
    for(const u of [-.237,.413]){
      const sink=new T.CylinderGeometry(.181,.184,.007,36).scale(1,1,.761);
      shape(sink,u,.901,-.38,0x66665f,null,'glass');
      for(let k=0;k<5;k++){
        const radius=.147-.03*k;
        shape(new T.CylinderGeometry(radius,radius,.002,32).scale(1,1,.76),u,.906+k*.0013,-.38,[0x827f72,0x979688,0xaaa998,0xb9b6a9,0x605e52][k],null,'lit');
      }
      shape(new T.TorusGeometry(.18,.009,6,32).scale(1,.765,1),u,.905,-.38,0xfaf3de,null,'lit',[pi/2,0,0]);
      rod([u,.9,-.225],[u,1.046,-.225],.014,chrome,10,'glass');
      rod([u,1.046,-.225],[u,1.046,-.306],.014,chrome,10,'glass');
      for(const s of [-1,1])cyl(u+s*.104,.925,-.226,.025,.033,.052,chrome,12,'glass');
      box(u,1.413,-.176,.38,.499,.043,0xb1a997,null,.005);
      box(u,1.413,-.203,.351,.47,.016,0x65705a,vinyl);
      box(u,1.291,-.213,.348,.196,.01,0x99987b,vinyl);
      paper(u+.061,1.447,-.222,.159,.248,u<0?11:5,-.029,0xc8bca6);
    }
    });
    box(.206,2.687,-.31,1.36,.062,.226,0x514e41,null);
    box(.206,2.65,-.31,1.27,.018,.176,0xffffeb,null,0,0,null,'glow');
  });
  block(4.808,.994,.61,1.51);
  // Stall screens parallel to the line of sight, with a short return and hardware.
  box(3.521,1.016,1.607,1.229,1.724,.04,0xb4b298,vinyl,.012);
  block(3.521,1.607,1.229,.04);
  box(2.927,1.015,1.81,.04,1.717,.4,0xb6b09b,vinyl);
  block(2.927,1.81,.04,.4);
  for(const x of [2.928,4.103]){
    cyl(x,.956,1.607,.026,.026,1.912,chrome);
    cyl(x,.05,1.607,.044,.046,.1,0x564f41);
  }
  rod([2.914,1.896,1.607],[4.13,1.896,1.607],.022,chrome);
  box(3.404,1.283,1.534,.31,.393,.117,0x898474,vinyl,.021);
  box(3.404,1.122,1.471,.239,.055,.017,0x302923,null);
  box(3.404,1.058,1.46,.189,.162,.009,0xd7d0bd,vinyl);
  cyl(3.742,.272,1.82,.176,.13,.544,0xe7dec7);
  box(3.997,.61,1.82,.192,.489,.345,0xe2dccc,vinyl,.035);
  block(3.815,1.82,.575,.349);
}

export function entryCabinet({group,box,cyl,rod,ball,shape,paper}){
  const metal=0x8c887a;
  group(1.663,.337,pi,()=>{
    box(0,.572,0,.789,1.144,.507,0x60473c,wood,.012);
    box(0,1.159,0,.806,.041,.522,0x684f46,wood,.009);
    box(0,.638,-.261,.751,.953,.021,0x443833);
    for(let i=0;i<4;i++){
      const y=.204+i*.218;
      box(0,y,-.289,.651,.147,.04,0x6b553d,wood,.013);
      paper(0,y,-.313,.54,.113,3+i,0,0xb6aa82);
      rod([-.31,y-.06,-.332],[.31,y-.06,-.332],.009,metal);
    }
    for(const s of [-1,1]){
      rod([s*.351,.069,-.302],[s*.351,1.145,-.302],.016,metal);
      ball(s*.353,1.143,-.305,.019,metal);
    }
    box(0,1.06,-.305,.621,.119,.025,0x302823);
    paper(0,1.06,-.32,.559,.091,2,0,0xaaa283);
    cyl(.105,1.202,-.148,.086,.051,.044,0xe3ded0,28);
    cyl(.105,1.226,-.148,.071,.075,.004,0xa5a08c,28);
    for(const s of [-1,1])shape(new T.CylinderGeometry(.034,.032,.012,16),-.171+s*.039,1.211,-.085,0x191719,null,'glass',[pi/2,0,0]);
    rod([-.273,1.224,-.083],[-.077,1.224,-.083],.006,0x26201a);
  });
  block(1.663,.36,.804,.568,'fixture');
  group(.953,.232,pi,()=>{
    for(const s of [-1,1])rod([s*.194,.013,0],[s*.194,.904,0],.008,metal);
    for(let j=0;j<4;j++){
      const y=.253+j*.24;
      for(const l of [-.128,0,.128])rod([-.196,y,l],[.196,y,l],.006,metal);
      for(let k=0;k<4;k++)box(.003*k,y+.012+k*.014,.002*k,.351,.014,.253,0xc5bba8,vinyl,.004,k*.026);
      const page=new T.PlaneGeometry(.341,.239);
      const uv=page.attributes.uv;
      for(let i=0;i<4;i++)uv.setXY(i,(1.03+.94*uv.getX(i))/4,(2.03+.94*uv.getY(i))/4);
      shape(page,0,y+.058,0,0xd4cabc,prints,'lit',[-pi/2,.04,0]);
    }
    box(.239,1.265,.124,.119,.143,.009,0x9d774e,wood,.004);
    for(const s of [-1,1])box(.239+.026*s,1.266,.111,.019,.044,.021,0x39271d);
  });
  block(.953,.232,.406,.341,'fixture');
}

export const barGlass=art(640,248,(c,w,h)=>{
  c.fillStyle='#191530';c.fillRect(0,0,w,h);
  for(let i=0;i<5;i++){
    c.fillStyle=i%2?'#362167':'#211d47';c.fillRect(i*128,9,122,h-18);
  }
  c.translate(621,0);c.scale(-1,1);c.lineJoin='round';c.font='bold 225px Georgia';
  for(const [width,col] of [[19,'#132dff'],[9,'#407dff'],[4,'#c2e7ff']]){
    c.lineWidth=width;c.strokeStyle=col;c.shadowBlur=22;c.shadowColor='#494cff';
    c.strokeText('BAR',21,201,548);
  }
});
