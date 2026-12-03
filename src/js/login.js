(function () {
  if (AbsensiAPI.currentUser()) return location.replace('input.html');
  $('#form-login').addEventListener('submit', function (e) {
    e.preventDefault();
    var r = AbsensiAPI.login($('#username').value, $('#password').value);
    if (r.ok) return location.replace('input.html');
    var m = $('#pesan'); m.textContent = r.error; m.hidden = false; $('#password').select();
  });
})();
