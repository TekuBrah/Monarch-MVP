import { PROFILE } from '../data/profile'
import { DEMO_CODE } from './onboardingSteps'

/**
 * Every string the welcome prints (R120-10). `COPY.md` in the Gate 120 hand-over
 * lists each against the drawn string, with the reason. APPROVED on 4 Dec 2026
 * (the review thread, delegated by Teku), with its edits applied here.
 *
 * The rule: say what this demo does. No account, no verification, no "secure",
 * no "smart", no personalisation, no terms that do not exist. Drawn copy that
 * was already honest is kept as drawn; drawn typos are fixed (Decision 75).
 * Titles are in title case, with articles and short prepositions lower-case;
 * a question stays in sentence case.
 */
export const COPY = {
  demoLine: 'Demo: nothing you enter here is saved or sent.',
  skip: 'Skip',
  next: 'Next',

  welcome: {
    logoAlt: 'Monarch',
    headline: 'Your Wealth, Your Reign',
    tagline: 'Banking for every generation',
    signUp: 'Sign Up',
    logIn: 'Log In',
    demoLine: 'This is a demo app. There are no real accounts.',
  },

  country: {
    title: 'Country of Residence',
    body: 'This demo is available in Malaysia only.',
    label: 'Country',
    value: 'Malaysia',
    pickerTitle: 'Country',
    pickerSubtitle: 'Choose your country of residence',
  },

  scan: {
    title: 'Scan Your IC',
    body: 'A real sign-up would photograph your IC here. This demo uses a sample card and never opens your camera.',
    tips: [
      'Place your IC on a flat surface.',
      'Make sure not to cover any details while holding your IC flat.',
      'Use a well-lit area and a plain background.',
      'Turn off the camera flash to reduce glare.',
    ],
  },

  sample: {
    title: 'Sample Photo of an IC',
    hint: 'This is a sample card. Your camera is not used.',
    shutter: 'Use the sample photo',
  },

  details: {
    title: 'Does everything look right?',
    body: 'These are the demo details a scan would fill in. You can edit the name and address.',
    name: 'Name',
    idNumber: 'IC Number',
    gender: 'Gender',
    dateOfBirth: 'Date of Birth',
    address: 'Address',
  },

  contact: {
    title: 'Add Your Contact Info',
    body: 'A real sign-up would use these to reach you. Here they are filled in for you and never used.',
    phone: 'Phone number',
    phoneHelper: 'No code is sent to this number.',
    email: 'Email',
    emailHelper: 'Not used in the demo.',
  },

  code: {
    title: 'Verify Your Phone',
    body: `A real sign-up would text a 6-digit code to ${PROFILE.phoneMasked}. Nothing was sent: type the demo code below.`,
    helper: `Demo code: ${DEMO_CODE}`,
    incomplete: 'Enter all 6 digits of the demo code.',
    wrong: `That isn't the demo code. Enter ${DEMO_CODE}.`,
  },

  password: {
    title: 'Create a Password',
    body: "This demo uses a fixed password, so there's nothing to type. There's no account, so it isn't saved.",
    password: 'Password',
    confirm: 'Re-enter password',
    reveal: 'Show password',
  },

  appearance: {
    title: 'Choose How Monarch Looks',
    body: "System follows your phone's light or dark setting. You can change this anytime in Settings.",
    card: 'Theme',
    finish: 'Finish Setup',
  },
} as const
