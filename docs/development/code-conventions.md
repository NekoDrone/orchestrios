# Code Conventions

Relying on ESLint will get you all the way there. Just use ESLint for goodness sake.

Comments are fine for code, but excessive comment use for the simplest of functions and changes is a telltale AI smell.

To reiterate Elpis' AI contribution guidelines, the use of LLMs to generate code as a starting point is fine, but if it's code that has obviously not been reviewed by a human, we will be rejecting it.

## `useEffect`

Generally, try to avoid using `useEffect`. If you are diligent, the only `useEffect` calls will be in custom hooks located at `src/lib/hooks`.

I personally (Serenity) am not too great at resisting `useEffect` myself, but if you are intending on contributing, I will be enforcing it.

Do as I say, not as I do :)
