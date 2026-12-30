const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const data=JSON.parse(fs.readFileSync('assets/product-ui/catalog.json'));
const context={IconSite:{},Map,Set,URL};vm.createContext(context);
for(const file of ['product-export','product-gallery'])vm.runInContext(fs.readFileSync('src/'+file+'.js','utf8'),context);
const engine=context.IconSite.productExporter(data,'https://design.viaim.cn/tools/assets/product-ui/catalog.json');
const gallery=context.IconSite.productGallery(data,engine);
assert.equal(data.library,true);
assert.equal(new Set(data.items.map(i=>i.id)).size,10097);
assert.equal(new Set(data.items.map(i=>i.sha256)).size,10040);
assert.equal(new Set(data.items.map(i=>i.language)).size,8);
const grouped=gallery.collect(null,'',{},null,{grouped:true});
assert.equal(grouped.rows.length,1496);
assert.equal(new Set(grouped.rows.flatMap(i=>i.versions.map(v=>v.id))).size,10097);
for(const item of data.items){
 assert.equal(engine.screenshot(item.id,item.language,item.variantId).src,item.src);
 assert.equal(engine.dimensions('raw',item.nativeScale,item.variantId,item.id).join('x'),[item.width,item.height].join('x'));
 assert(item.src.includes('/v7/originals/')&&item.thumbnail.src.includes('/v7/thumbnails/'));
}
assert.equal(Object.keys(data.simulation.layouts).length,0);
for(const language of data.locales){
 const selected=gallery.collect(null,'',{language:language.id},null,{grouped:false});
 assert.equal(selected.rows.length,data.items.filter(i=>i.language===language.id).length);
 assert(selected.rows.every(i=>i.language===language.id));
}
console.log('V7 source completeness, grouping, filters, native dimensions and sample exclusion passed');

// Every real source keeps its capture device/view even when an old URL or batch
// carries a different model. Compatible finishes of the same view remain valid.
for(const item of [...new Map(data.items.map(i=>[i.deviceId+'/'+i.viewId,i])).values()]){
 for(const requested of data.mockupVariants){
  const model=engine.variantFor(item.id,requested.id);
  assert.equal(model.deviceId,item.deviceId);assert.equal(model.viewId,item.viewId);
  if(requested.deviceId===item.deviceId&&requested.viewId===item.viewId)assert.equal(model.id,requested.id);
 }
}
console.log('Source device/view invariants passed');
