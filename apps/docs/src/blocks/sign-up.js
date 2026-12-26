const signUp = document.querySelector('.sign-up form');

signUp.addEventListener('submit', (event) => {
  event.preventDefault();
  // Runs once the browser has checked the fields. Send them to your server here.
  console.log('sign up', new FormData(signUp).get('email'));
});
