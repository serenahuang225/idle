import {build} from 'vite'
import {writeFileSync} from 'node:fs'
let [result]=await build({build:{write:false,lib:{entry:'scenes/toilet/scene.js',name:'room',formats:['iife']},minify:true}})
writeFileSync('mobile/room.js','export default '+JSON.stringify('<!DOCTYPE html><meta name="viewport" content="width=device-width,initial-scale=1"><body><script>'+result.output[0].code.replaceAll('</script','<\\/script')+'</script>'))
