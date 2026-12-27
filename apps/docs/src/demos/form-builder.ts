/** The form on the form builder page. */
export const eventForm = {
  title: 'Come to the workshop',
  submit: 'Sign up',
  fields: [
    { name: 'who', type: 'text', label: 'Your name', required: true },
    {
      name: 'mail',
      type: 'email',
      label: 'Email',
      help: 'Only for news about this day.',
      required: true,
    },
    {
      name: 'how',
      type: 'radio',
      label: 'How do you join?',
      options: ['On site', 'Online'],
      required: true,
    },
    {
      name: 'food',
      type: 'select',
      label: 'Lunch',
      options: ['Vegetarian', 'Vegan', 'No lunch'],
      showIf: { field: 'how', is: 'On site' },
    },
    {
      name: 'topics',
      type: 'checks',
      label: 'What interests you?',
      options: ['Clay', 'Print', 'Paper'],
    },
  ],
};
