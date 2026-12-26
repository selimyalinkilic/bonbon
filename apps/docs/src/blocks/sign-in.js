const signIn = document.querySelector('.sign-in form');

signIn.addEventListener('submit', (event) => {
  event.preventDefault();
  // Runs once the browser has checked the fields. Send them to your server here.
  const { email, password } = Object.fromEntries(new FormData(signIn));
  console.log('sign in', email, password.length);
});
