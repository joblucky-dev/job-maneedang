export type ProductImageDisplayState='processing'|'ready'|'error';

export type ProductImageStateInput={
 processingStatus:string;
 scanStatus:string;
 previewUrl:string|null;
};

export function productImageDisplayState(media:ProductImageStateInput,imageLoadFailed=false):ProductImageDisplayState{
 if(imageLoadFailed||media.processingStatus==='FAILED'||media.scanStatus==='INFECTED')return 'error';
 if(media.processingStatus==='READY'&&media.scanStatus==='CLEAN'&&Boolean(media.previewUrl))return 'ready';
 return 'processing';
}
