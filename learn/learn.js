// Question pages: turns each written-out question into buttons. Without JavaScript the page shows the options and "Show the answer".
document.querySelectorAll('.mcq').forEach(function (box) {
  var list = box.querySelector('ul'), more = box.querySelector('details'), why = more.querySelector('span'), good = +box.dataset.a, btns = [];
  var out = document.createElement('div'); out.setAttribute('role', 'status');
  list.querySelectorAll('li').forEach(function (li, i) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'opt'; b.textContent = li.textContent;
    b.onclick = function () {
      var ok = i === good, p = document.createElement('p'), s = document.createElement('b');
      btns.forEach(function (x, j) { x.disabled = true; if (j === good) x.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      s.textContent = document.body.dataset[ok ? 'right' : 'wrong'];
      p.className = ok ? 'why' : 'why no'; p.append(s, ' ' + why.textContent); out.append(p);
    };
    btns.push(b); li.className = 'b'; li.replaceChildren(b);
  });
  more.replaceWith(out);
});
