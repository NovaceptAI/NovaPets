import PolicyPage from '../components/PolicyPage';

const SECTIONS = [
  {
    id: 'what',
    title: 'What we collect',
    body: (
      <ul>
        <li><strong>To take your order:</strong> your name, phone number, address, pincode and what you ordered.</li>
        <li><strong>To make a portrait:</strong> the photos you send, your pet&rsquo;s name and any message you want printed.</li>
        <li><strong>When you write to us:</strong> what you tell us, for example about adopting, fostering or a rescue case.</li>
        <li><strong>When you pay:</strong> the amount, the payment&rsquo;s reference number and whether it went through. We don&rsquo;t get your card number, PIN or OTP.</li>
        <li><strong>When you visit the site:</strong> the pages you open, your type of device, your rough location and your IP address.</li>
      </ul>
    )
  },
  {
    id: 'why',
    title: 'What we use it for',
    body: (
      <p>
        We use it to make and deliver your order, answer you, handle refunds, keep the accounts the law asks for
        and see which pages people use. We don&rsquo;t sell your details.
      </p>
    )
  },
  {
    id: 'photos',
    title: 'Your photos',
    body: (
      <p>
        We use your photos only for your order. That means putting them into an AI picture tool run by another company.
        We never post your photo or your pet&rsquo;s portrait unless you say yes.
      </p>
    )
  },
  {
    id: 'sharing',
    title: 'Who else sees it',
    body: (
      <>
        <p>We share only what each of these needs for its part:</p>
        <ul>
          <li>WhatsApp, which carries our messages with you</li>
          <li>the AI picture tool, if you order a portrait or a printed item</li>
          <li>the companies that print and deliver your order</li>
          <li>Razorpay and the banks, if you pay online. Razorpay also gets your order and delivery details, so we can match each payment to its order</li>
          <li>Google, which counts visits to the site and supplies its lettering</li>
          <li>the authorities, if the law requires it</li>
        </ul>
        <p>Some of these companies keep data outside India.</p>
      </>
    )
  },
  {
    id: 'device',
    title: 'What stays on your device',
    body: (
      <>
        <p>
          The site remembers your cart, your pet&rsquo;s name and their bowl size in your own browser. An old cart is
          cleared the next time you visit after 24 hours. The order form puts your name and address into a WhatsApp
          message, and we get them only when you send it.
        </p>
        <p>
          Google Analytics uses cookies to count visits. You can block or delete cookies in your browser
          and the site will still work.
        </p>
      </>
    )
  },
  {
    id: 'keeping',
    title: 'How long we keep it',
    body: (
      <p>
        We keep your details and photos for as long as we need them for your order and any problem with it.
        We keep payment and order records for as long as tax law asks.
      </p>
    )
  },
  {
    id: 'choices',
    title: 'Your choices',
    body: (
      <p>
        You can ask what we hold about you, have it corrected, or have your details and photos deleted.
        Message or email us and we&rsquo;ll do it, apart from records the law makes us keep.
      </p>
    )
  }
];

function Privacy() {
  return (
    <PolicyPage
      title="Privacy policy"
      intro="What NovaPets knows about you, why we need it and who else sees it."
      sections={SECTIONS}
    />
  );
}

export default Privacy;
