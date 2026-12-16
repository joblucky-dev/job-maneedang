import {Icon} from './icons';
import {resolvedCategoryIconName} from './category-icon-map';

export function CategoryIcon({iconKey,slug,nameTh,nameEn,className}:{iconKey:string|null|undefined;slug?:string|null;nameTh?:string|null;nameEn?:string|null;className?:string}){
 return <Icon name={resolvedCategoryIconName(iconKey,slug,nameTh,nameEn)} className={className} width="26" height="26"/>;
}
