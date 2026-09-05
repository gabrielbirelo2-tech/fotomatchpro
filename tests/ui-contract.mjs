import fs from 'node:fs';
const files=['public/index.html','public/js/app.js','public/js/admin.js','public/js/gallery.js','public/js/public-pages.js','public/js/components.js','public/js/cv.js'];
const text=files.map(f=>fs.readFileSync(f,'utf8')).join('\n');
const must=[
  'Novo evento','Dashboard','Eventos','Pedidos','Clientes','Relatórios','Cupons','Armazenamento','Configurações',
  'Times','Jogadores','Campeonatos','Equipe','Ver como cliente','Escolha seu pacote','Favoritos','Finalizar pedido',
  'Encontrar minhas fotos','Pré-venda de jogador','Pix','QR','Marca d\'água','Reenviar falhas','Pausar','Baixar todas em ZIP','Baixar original','Enviar fotos',
  'Histórico','Enviar capa','Escolher da galeria','Salvar como preset','Aplicar sugestões marcadas','Primeiros X','Data inicial','Todas as fotos','WhatsApp','Prontidão de produção','BAIXAR MINHAS FOTOS','Pagamento em dinheiro','A receber'
];
for(const s of must){if(!text.includes(s)){console.error('Ausente na interface:',s);process.exit(1)}}
for(const bad of [/\bTODO\b/i,/\bFIXME\b/i,/em breve/i,/próxima versão/i]){if(bad.test(text)){console.error('Marcador incompleto encontrado:',bad);process.exit(1)}}
const imports=[...fs.readFileSync('public/js/app.js','utf8').matchAll(/from ['"](\.\/[^'"]+)['"]/g)].map(m=>m[1]);
for(const i of imports){const p='public/js/'+i.replace('./','');if(!fs.existsSync(p)){console.error('Import quebrado:',p);process.exit(1)}}
console.log(`Contrato de UI OK: ${must.length} recursos visíveis verificados e imports principais resolvidos.`);
