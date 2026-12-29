/* Dedicated worker: OPFS scratch lives outside the Suitcase. */
self.onmessage=async e=>{
 let access=null;
 try{
  const {source,columns,directions,n,width,scratch}=e.data;
  const root=await navigator.storage.getDirectory(),dir=await root.getDirectoryHandle(scratch,{create:true}),file=await dir.getFileHandle("ordered.csv",{create:true});
  access=await file.createSyncAccessHandle();
  const result=await DS82SortCore.build({source,columns,directions,n,width,handle:access,report:(phase,i,total)=>postMessage({phase,i,total})});
  access.close();access=null;postMessage({result});
 }catch(e){if(access)try{access.close()}catch(_){}postMessage({error:e.message});}
};
