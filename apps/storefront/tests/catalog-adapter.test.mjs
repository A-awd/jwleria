import test from 'node:test';
import assert from 'node:assert/strict';
import {queryCatalog,publicProduct,readProduct,listCollections,readBrandPage} from '../src/server/supabase-catalog.mjs';
import {extractProducts} from '../../../scripts/catalog-intake/extract.mjs';
const row={id:'id-1',slug:'test-piece',reference:'REF-1',brand_slug:'test-brand',category_slug:'watches',collection_slug:'test-collection',collection_ar:'اختبار',collection_en:'Test',name_ar:'قطعة',name_en:'Piece',images:['https://example.com/image.webp'],published_at:'2026-10-04T00:00:00Z',price:900,secret:'private'};
const config={url:'https://test.supabase.co',key:'sb_publishable_TEST'};
test('Server query is bounded and filtered without requesting private fields',async()=>{
  let requested;
  const result=await queryCatalog(config,{brand:'test-brand',collection:'test-collection',search:'سَاعة',page:2,pageSize:120},async(url,opts)=>{
    requested=url;assert.equal(opts.headers.apikey,config.key);assert.equal(opts.headers.Authorization,undefined);
    return new Response(JSON.stringify([row]),{status:200,headers:{'Content-Range':'100-100/101'}});
  });
  assert.equal(requested.searchParams.get('limit'),'100');assert.equal(requested.searchParams.get('offset'),'100');
  assert.equal(requested.searchParams.get('brand_slug'),'eq.test-brand');assert.equal(requested.searchParams.get('collection_slug'),'eq.test-collection');
  assert.equal(requested.searchParams.get('collection_kind'),'eq.collection');
  assert.ok(!requested.searchParams.get('select').includes('price'));
  assert.equal(result.pages,2);assert.equal(result.items[0].isPreview,false);assert.ok(!('price' in result.items[0])&&!('secret' in result.items[0]));
});
test('Catalog failures stay failures and invalid image URLs are rejected',async()=>{
  await assert.rejects(queryCatalog(config,{},async()=>new Response('denied',{status:403})),/403/);
  assert.throws(()=>publicProduct({...row,images:['javascript:alert(1)']}),/images/);
  assert.equal(await readProduct(config,'not/a/slug',()=>{throw Error('must not fetch')}),undefined);
});
test('Facts-only products have no substituted image and cannot claim licensed media',()=>{
  const product=publicProduct({...row,images:[],media_state:'facts_only'});
  assert.equal(product.image,null);assert.deepEqual(product.images,[]);assert.equal(product.mediaKind,'facts-only');assert.equal(product.isPreview,false);
  assert.throws(()=>publicProduct({...row,images:[]}),/images/);
  assert.throws(()=>publicProduct({...row,media_state:'facts_only'}),/images/);
});
test('Public summaries use approved factual descriptions without leaking source marketing',()=>{
  const product=publicProduct({...row,description_ar:'فولاذ، 41 مم.',description_en:'Steel, 41 mm.',source_description:'Private source copy',provenance:{secret:'private'}});
  assert.equal(product.summary.ar,'فولاذ، 41 مم.');assert.equal(product.summary.en,'Steel, 41 mm.');
  assert.ok(!('source_description' in product)&&!('provenance' in product));
});
test('source groups stay qualified in public data and cannot impersonate named collections',()=>{
  assert.equal(publicProduct(row).collectionKind,'collection');
  const grouped=publicProduct({...row,collection_kind:'source_group',description_ar:'قطعة بمواصفات موثقة.',description_en:'A factual product.'});
  assert.equal(grouped.collectionKind,'source-group');assert.equal(grouped.summary.en,'A factual product.');
  assert.throws(()=>publicProduct({...row,collection_kind:'unknown'}),/collection kind/);
});
test('Source extraction requires variant identity and collection; offers never enter candidates',()=>{
  const html='<script type="application/ld+json">invalid JSON</script><script type="application/ld+json">'+JSON.stringify({'@graph':[{'@type':'Product',sku:'variant-1',mpn:'model-1',name:'Piece',image:'https://example.com/image.webp',material:'stainless steel',description:'Source advertising text',offers:{price:900}}]})+'</script>';
  const source={id:'source',brand:'Brand',page_url:'https://example.com/product',collection_slug:'collection',collections:{collection:'Collection'}};
  const result=extractProducts(html,source);assert.equal(result.length,1);assert.equal(result[0].external_id,'variant-1');assert.ok(!('offers' in result[0])&&!('price' in result[0]));
  assert.equal(result[0].source_description,'Source advertising text');assert.match(result[0].description_en,/Material: stainless steel/);assert.doesNotMatch(result[0].description_en,/advertising/);
  assert.throws(()=>extractProducts(html,{...source,collections:{}}),/mapping/);
});
test('Reviewed live collection names are consistent across products and filters',async()=>{
  const tankRow={...row,brand_slug:'cartier',collection_slug:'tank',collection_ar:'tank',collection_en:'tank'};
  const tank=publicProduct({...tankRow,collection_fr:'Tank FR',collection_es:'Tank ES',jwleria_code:12345});
  assert.deepEqual(tank.collection,{ar:'تانك',en:'Tank',fr:'Tank FR',es:'Tank ES'});
  assert.equal(tank.jwleriaCode,12345);
  assert.equal(publicProduct({...tankRow,collection_kind:'source_group'}).collection.en,'tank');
  assert.equal(publicProduct({...row,brand_slug:'cartier',collection_slug:'ballon-de-cartier',collection_ar:'ballon de cartier',collection_en:' ballon de cartier '}).collection.en,'Ballon de Cartier');
  assert.equal(publicProduct({...row,brand_slug:'van-cleef-and-arpels',collection_slug:'perlee',collection_ar:'بيرليه',collection_en:'Perlée'}).collection.en,'Perlée');
  assert.equal(publicProduct({...row,brand_slug:'other',collection_slug:'tank',collection_ar:'tank',collection_en:'tank'}).collection.en,'tank');
  assert.equal(publicProduct({...row,brand_slug:'rolex',collection_slug:'datejust',collection_ar:'datejust',collection_en:'datejust',description_ar:undefined,description_en:undefined}).summary.en,'Piece — Datejust');
  const collections=[{collection_slug:'tank',collection_ar:'tank',collection_en:'tank'}];
  const expected=[{slug:'tank',name:{ar:'تانك',en:'Tank'}}];
  const listed=await listCollections(config,'cartier',async()=>Response.json(collections));
  assert.deepEqual(listed,expected);
  const brandPage=await readBrandPage(config,'cartier',{},async()=>Response.json({
    items:[tankRow], collections, brands:[], brand:null, total:1, page:1, pageSize:12, pages:1,
  }));
  assert.deepEqual(brandPage.collections,expected);
});
