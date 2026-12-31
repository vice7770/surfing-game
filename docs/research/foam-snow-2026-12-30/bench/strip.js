// strip.js: this step at midday and sunset, today | flat | new; run kinds.js first
const h=await hold(); const done=[]; for (const t of 'HOURS'.split('-')) for (const k of 'KINDS'.split('-')) { kind(k); await look('m-'+h.step+'-'+t+'-'+k,{time:t,type:'image/png'}); done.push(t+' '+k); } kind('today'); return h.step+': '+done.join(', ');
