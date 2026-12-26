import { Button, Card, PinInput } from '@bonbon-ui/react';
import type { BbPinInput } from 'bonbon-ui/pin-input';
import { useEffect, useRef, useState } from 'react';

export function Code() {
  const pin = useRef<BbPinInput>(null);
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [inside, setInside] = useState(false);
  // Counts the codes that were sent; each one starts the pause anew.
  const [sent, setSent] = useState(1);
  const [waiting, setWaiting] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setWaiting(false), 30_000);
    return () => clearTimeout(timer);
  }, [sent]);

  const check = () => {
    // Ask your server here. This sample takes 123456.
    const right = pin.current?.value === '123456';
    setError(right ? '' : 'This code is not right');
    setInside(right);
  };
  const again = () => {
    // Send the code once more here.
    setValue('');
    setWaiting(true);
    setSent(sent + 1);
    pin.current?.focus();
  };

  return (
    <section className="verify">
      <Card>
        <h1 slot="heading">Enter the code</h1>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            check();
          }}
        >
          <p>We sent six numbers to the phone that ends with 43.</p>
          <PinInput
            ref={pin}
            name="code"
            label="Code"
            length={6}
            required
            value={value}
            error={error}
            onInput={(event) => {
              const now = (event.target as BbPinInput).value;
              setValue(now);
              if (now.length < 6) setError('');
            }}
            onComplete={check}
          />
          <Button type="submit">Go on</Button>
        </form>
        <p className="verify-again" role="status">
          {inside
            ? 'Thank you, you are in.'
            : waiting
              ? 'You can ask for a new code in 30 seconds.'
              : 'Nothing arrived?'}
        </p>
        <Button className="verify-new" variant="ghost" disabled={waiting} onClick={again}>
          Send a new code
        </Button>
      </Card>
    </section>
  );
}
