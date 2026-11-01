import http from 'node:http';
import { handle } from './src/app.mjs';
import { cfg, productionIssues } from './src/config.mjs';
import { logEvent } from './src/log.mjs';
const issues=productionIssues();
if(cfg.nodeEnv==='production'&&cfg.productionStrict&&issues.some(x=>!x.includes('STORAGE_DRIVER=local'))){console.error('\nFotoMatch Pro recusou iniciar: configuração de produção incompleta.\n- '+issues.join('\n- ')+'\n');process.exit(1)}
if(issues.length)console.warn('\nAvisos de produção:\n- '+issues.join('\n- ')+'\n');
const server=http.createServer(handle);server.requestTimeout=120000;server.headersTimeout=65000;
server.listen(cfg.port,'0.0.0.0',()=>{console.log(`\nFotoMatch Pro v2.0 ativo em ${cfg.appUrl}\n`);logEvent('info','server_start',{port:cfg.port,env:cfg.nodeEnv})});
process.on('SIGINT',()=>server.close(()=>process.exit(0)));process.on('SIGTERM',()=>server.close(()=>process.exit(0)));
