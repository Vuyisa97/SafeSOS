# SafeSOS Native App

SafeSOS is an Expo / React Native safety prototype. It supports deliberate SOS activation, device-local emergency history, foreground location, and manual call or text actions for a saved contact.

## Open and run in VS Code

1. Extract the ZIP and open the `SafeSOS-Project` folder in VS Code.
2. Install Node.js 24 and pnpm.
3. In the VS Code terminal, run:

   ```sh
   pnpm install
   cd artifacts/safesos-native
   pnpm exec expo start --port 8081
   ```

4. Open the QR code with Expo Go, or press `w` in the Expo terminal to view the web-compatible preview.

## Checks

From the project root:

```sh
pnpm --filter @workspace/safesos-native run typecheck
```

## Prototype limitations

SafeSOS is not an official emergency-service application. It does not guarantee delivery of alerts, background location tracking, dispatch, calls, or responder assistance. Calling and texting a saved contact opens the device's phone or messaging app; the user confirms the call or sends the message. A prefilled text may include the emergency location when available, and is not sent automatically.
