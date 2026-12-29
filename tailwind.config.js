import localSuitePreset from 'local-suite-ui/tailwind-preset';

/** @type {import('tailwindcss').Config} */
export default {
  presets: [localSuitePreset],
  content: ['./public/**/*.html', './public/assets/**/*.js'],
};
