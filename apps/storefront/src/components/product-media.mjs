import grayTiles from './card-tiles.json' with { type: 'json' };
import primaryTiles from './primary-tiles.json' with { type: 'json' };

// The key is the content-addressed filename of the current approved primary.
function grayTile(product) {
 const image=product.imageVariants?.[0];
 return image?.canvas==='white_square' ? grayTiles[image.src.split('/').at(-1)] : undefined;
}
export const hasGrayCardTile=product=>product.imageVariants?.[0]?.canvas==='flat_tile'||Boolean(grayTile(product));

const primaryTile = (product) => {
 const image = product.imageVariants?.[0];
 return image && (grayTile(product) ?? primaryTiles[image.src.split('/').at(-1)]);
};

export const hasGrayPrimaryTile = (product) => product.imageVariants?.[0]?.canvas === 'flat_tile' || Boolean(primaryTile(product));

// Match the existing two/three/four-column grid. Large originals never enter a card srcset.
export const TILE_FILL=0.7;
const col2='((100vw - clamp(2.5rem, 9vw, 8rem) - clamp(1rem, 2.5vw, 2rem)) / 2)';
const col3='((100vw - clamp(2.5rem, 9vw, 8rem) - clamp(2rem, 5vw, 4rem)) / 3)';
const col4='((100vw - clamp(2.5rem, 9vw, 8rem) - 6rem) / 4)';
const inTile=column=>`calc(${TILE_FILL} * ${column})`;
const threeColumns=`(min-width: 100rem) ${Math.round(470*TILE_FILL)}px, (min-width: 56rem) ${inTile(col3)}, ${inTile(col2)}`;
const cardSizes=`(min-width: 100rem) ${Math.round(344*TILE_FILL)}px, (min-width: 80rem) ${inTile(col4)}, (min-width: 56rem) ${inTile(col3)}, ${inTile(col2)}`;
// Gray tiles include their own margin. White squares with no gray version still include part of it.
const fitted=(column,fill)=>`calc(${fill} * ${column})`;
const preparedSizes=(columns,fill)=>columns===3
 ? `(min-width: 100rem) ${Math.round(470*fill)}px, (min-width: 56rem) ${fitted(col3,fill)}, ${fitted(col2,fill)}`
 : `(min-width: 100rem) ${Math.round(344*fill)}px, (min-width: 80rem) ${fitted(col4,fill)}, (min-width: 56rem) ${fitted(col3,fill)}, ${fitted(col2,fill)}`;
// On a phone the photograph sits in a frame of clamp(10rem, 30svh, 20rem) and is contained (decision 0020). A portrait
// or square photograph is then as wide as the frame is high times its aspect, not as wide as its column, so the size
// hint names that width and a phone loads the rendition it shows instead of a larger one (decision 0021). On common
// phones, from 360x640 to 430x932, the height binds up to an aspect of 1.38; wider photographs fill their column.
const FRAME_VH=30;
const HEIGHT_BOUND_ASPECT=1.38;
const phoneWidth=(image,column)=>{
 const aspect=image&&image.width>0&&image.height>0?image.width/image.height:undefined;
 return aspect!==undefined&&aspect<=HEIGHT_BOUND_ASPECT?`calc(${+(FRAME_VH*aspect).toFixed(1)}vh)`:column;
};
const detailSizes=image=>`(min-width: 100rem) 840px, (min-width: 60rem) 54vw, ${phoneWidth(image,'86vw')}`;
const secondaryDetailSizes=image=>`(min-width: 100rem) 414px, (min-width: 60rem) calc(27vw - .375rem), ${phoneWidth(image,'86vw')}`;
// A one-image gallery is not a carousel: the photograph spans the content width (decision 0019).
const singleDetailSizes=image=>`(min-width: 100rem) 840px, (min-width: 60rem) 54vw, ${phoneWidth(image,'calc(100vw - 2.5rem)')}`;
const primaryOriginalSizes=(image,single)=>{
 const aspect=+(image.width/image.height).toFixed(4);
 const column=single?'calc(100vw - 2.5rem)':'86vw';
 return `(min-width: 100rem) 840px, (min-width: 60rem) 54vw, min(${column}, calc(clamp(10rem, 40svh, 24rem) * ${aspect}))`;
};
// Another variant's photograph is shown small and apart (decision 0019), in a 5.5rem column (decision 0020).
const thumbSizes='5.5rem';
const primaryFrameSizes='(min-width: 60rem) min(54vw, 42rem), min(86vw, clamp(10rem, 40svh, 24rem))';

/**
 * The largest approved file of a photograph, offered on demand (decision 0021). A phone loads the rendition its frame
 * shows, which can be softer under pinch-zoom; this file is the most detail that exists, never an enlargement.
 * @param {import('../contracts/catalog').PublicProduct} product
 */
export function fullSizeImage(product,index=0){
 const image=product.imageVariants?.[index];
 if(!image?.variants?.length)return undefined;
 const largest=image.variants.reduce((a,b)=>(b.width>a.width?b:a));
 return {src:largest.src,width:largest.width,height:largest.height};
}

/** The share image (og:image): the first image, unless it needs a visible credit, which a share preview cannot carry.
 * @param {import('../contracts/catalog').PublicProduct} product */
export const shareImage=product=>product.image&&!product.imageVariants?.[0]?.attribution&&!product.imageVariants?.[0]?.permissionCredit?product.image:null;

/**
 * @param {import('../contracts/catalog').PublicProduct} product
 * @param {'card' | 'primary' | 'detail' | 'single' | 'thumb'} kind 'primary' is the first gallery image; 'thumb' a small
 *   secondary photograph, limited to renditions of at most 640px.
 */
export function productMedia(product,index=0,kind='card',columns=4){
 const src=product.images[index];
 if(!src)throw new Error('Product image missing');
 const image=product.imageVariants?.[index];
 if(!image)return {src,width:kind==='card'?800:1200,height:kind==='card'?1000:1500};
 const tile=index===0?(kind==='primary'?primaryTile(product):kind==='card'?grayTile(product):undefined):undefined;
 if(tile){
   const [key,width]=tile;
   const path='/images/card-tiles/'+key;
   if(kind==='primary'){
     return {src:path+'-'+width+'.webp',width,height:width,
       ...(width>320?{srcset:path+'-320.webp 320w, '+path+'-'+width+'.webp '+width+'w',sizes:primaryFrameSizes}:{})};
   }
   return {src:path+'-320.webp',width:320,height:320,
     ...(width===640?{srcset:path+'-320.webp 320w, '+path+'-640.webp 640w',sizes:preparedSizes(columns,1)}:{})};
 }
 const small=kind==='card'||kind==='thumb';
 const variants=small?image.variants.filter(v=>v.width<=(kind==='thumb'?640:960)):image.variants;
 if(!variants.length)throw new Error('Responsive card derivative missing');
 const fallback=small?(variants.filter(v=>v.width<=(kind==='thumb'?320:640)).at(-1)??variants[0]):image;
 let sizes;
 if(kind==='card') sizes=image.canvas==='flat_tile'?preparedSizes(columns,1)
  :image.canvas==='white_square'?preparedSizes(columns,0.85):(columns===3?threeColumns:cardSizes);
 else if(kind==='thumb') sizes=thumbSizes;
 else if(kind==='primary') sizes=primaryFrameSizes;
 else if(index===0&&!image.canvas&&product.categorySlug!=='watches'&&image.width>0&&image.height>0) sizes=primaryOriginalSizes(image,kind==='single');
 else sizes=kind==='single'?singleDetailSizes(image):(index===0?detailSizes(image):secondaryDetailSizes(image));
 return {src:fallback.src,width:fallback.width,height:fallback.height,srcset:variants.map(v=>`${v.src} ${v.width}w`).join(', '),sizes};
}
