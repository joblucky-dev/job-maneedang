type OfficialMdgLogoProps={className?:string;alt?:string};

export function OfficialMdgLogo({className,alt='MDG'}:OfficialMdgLogoProps){
 return <img className={className} src="/brand/mdg-mark-red-white.webp" width="96" height="96" alt={alt}/>;
}
