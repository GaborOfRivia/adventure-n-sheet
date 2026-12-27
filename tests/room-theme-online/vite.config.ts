import {defineConfig} from "vite";
import react from "@vitejs/plugin-react";
import {fileURLToPath} from "node:url";
const localAuth=fileURLToPath(new URL("./localAuthClient.ts",import.meta.url));
export default defineConfig({
  plugins:[{name:"isolated-authenticated-room-test",enforce:"pre",resolveId(source,importer){
    if(source==="@/lib/onlineAuthClient"||(source==="./onlineAuthClient"&&importer?.replaceAll("\\","/").includes("/src/lib/")))return localAuth;
    return null;
  }},react()],
  resolve:{alias:{"@":fileURLToPath(new URL("../../src",import.meta.url))}},
  server:{host:"127.0.0.1",port:4178,strictPort:true}
});
