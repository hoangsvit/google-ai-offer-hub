import { cookies } from "next/headers";
export async function readPreferences():Promise<{lang:"en"|"vi";theme:"dark"|"light"|"system"}> {
 const jar=await cookies();
 const theme=jar.get("offer-theme")?.value;
 return {lang:jar.get("offer-lang")?.value==="vi"?"vi":"en",theme:theme==="dark"||theme==="light"?theme:"system"};
}
