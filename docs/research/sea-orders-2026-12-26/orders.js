// Writes down when each order of steps leaves for the sea's worker and when each answer is read, among the marks (seaOrders=two).
const K = window.__weak, post = Worker.prototype.postMessage, seen = new WeakSet();
Worker.prototype.postMessage = function (message, ...rest) {
  if (message?.type === 'advance' && K.on) K.marks.push([+performance.now().toFixed(1), { order: message.steps }]);
  if (message?.type === 'input' && K.on) K.marks.push([+performance.now().toFixed(1), { renew: 1 }]);
  if (message?.type === 'advance' && !seen.has(this)) { seen.add(this); this.addEventListener('message', ({ data }) => { if (data.type === 'snapshot' && K.on) K.marks.push([+performance.now().toFixed(1), { read: 1 }]); }); }
  return post.call(this, message, ...rest);
};
return 'orders are written down';
