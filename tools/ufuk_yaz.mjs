// docs/UFUK.md dosyasını tools/ufuk.json (ölçüt) ve docs/oyun-olcum.json (sonuç) dosyalarından üretir: node tools/ufuk_yaz.mjs
import { readFileSync, writeFileSync } from 'node:fs';
const U = JSON.parse(readFileSync('tools/ufuk.json')), O = JSON.parse(readFileSync('docs/oyun-olcum.json')), S = O.sonuc, kac = (L) => L.filter((i) => S[i].sonuc === 'GEÇTİ').length, ids = (a) => a.madde.map((m) => m[0]), BOY = { S: 'küçük', M: 'orta', L: 'büyük' };
const hep = U.alanlar.flatMap(ids), as = U.asamalar.flatMap((a) => a.madde), simdi = hep.filter((i) => S[i].sonuc === 'GEÇTİ'), acik = hep.filter((i) => S[i].sonuc !== 'GEÇTİ' && !as.includes(i)); if (acik.length) throw new Error('aşaması olmayan madde: ' + acik);
let top = new Set(simdi); const satir = U.asamalar.map((a) => { a.madde.forEach((i) => top.add(i)); return `| ${a.ad} | ${a.ne} | ${a.madde.join(', ')} | ${top.size * 2.5} |`; });
writeFileSync('docs/UFUK.md', `# Oyun ufku ve ölçütü

**Bugün: ${O.puan} / 100** (${O.tarih}, canlı sitede ölçüldü). On alan, kırk madde, her biri 2,5 puan. Bir madde ya geçer ya kalır.

Bu puan \`BENCHMARK.md\`'deki 100 puandan ayrıdır. Oradaki kampüs modelinin gerçeğe benzerliğini, buradaki oyunu ölçer.

| Alan | Bugün | İş |
|---|---|---|
${U.alanlar.map((a) => `| ${a.id}. ${a.ad} | ${kac(ids(a))} / 4 | ${BOY[a.boy]} |`).join('\n')}

## Sıra
| Aşama | Amaç | Maddeler | Bitince puan |
|---|---|---|---|
| Bugün | | ${simdi.join(', ')} | ${O.puan} |
${satir.join('\n')}

Aşama puanı, o aşamanın bütün maddeleri geçerse ulaşılacak değerdir; söz değil hedeftir.

## Bilinen kusurlar
${U.kusur.map((k) => `- ${k}`).join('\n')}

${U.duzeldi}

## Kullanıcının kararı gerekenler
${U.karar.map((k) => `- ${k}`).join('\n')}

${U.alanlar.map((a) => `## ${a.id}. ${a.ad}
${a.bugun}

Eklenebilir: ${a.fikir.map((f, i) => (i ? f[0].toLocaleLowerCase('tr') + f.slice(1) : f)).join('; ')}.

| | Ölçüt | Sonuç | Ölçülen |
|---|---|---|---|
${a.madde.map(([i, , t]) => `| ${i} | ${t} | ${S[i].sonuc === 'GEÇTİ' ? '**geçti**' : S[i].sonuc === 'KALDI' ? 'kaldı' : 'ölçülmedi'} | ${S[i].olcum.replaceAll('|', '/')} |`).join('\n')}
`).join('\n')}
## Nasıl ölçülür
\`node tools/oyun_olc.mjs [adres]\` bütün maddeleri sınar, \`node tools/ufuk_yaz.mjs\` bu belgeyi yeniler. Eşikler \`tools/ufuk.json\` dosyasında, ölçümden önce yazıldı; özelliği geçirmek için değiştirilmez.

- **Yarış dengesi** görüntüsüz ve hızlandırılmış 30 yarışla ölçülür. İyi sürücü yolu ve trafiği görür, boost kullanır, ama drift yapmaz ve insan değildir; gerçek oyuncunun yerini tutmaz.
- **Olmayan özellik** kaldı sayılır. Özellik eklenince betiğe onu gerçekten kullanan bir sınama yazılır; yalnız düğmesinin görünmesi yetmez.
- **İç içe geçme** sınaması aracı üç daireyle temsil eder ve çakışmayı eksik sayar. Trafik her ölçümde farklı yerde olduğundan sayı değişir, ölçüt sıfırdır.
- **Ölçülmedi** yazan iki madde gerçek telefon ve gerçek oyuncu ister; puan verilmez.
- Oynama zevki doğrudan ölçülmez. Ona en yakın madde I4'tür; öteki maddeler dolaylı işarettir.
- Görevler, yarışlar, rakipler, polis ve hava durumu kurgudur. Sokak, durak ve bina yerleri gerçek kayıttan gelmeye devam eder.
`);
console.log(O.puan, simdi.join(' '));
