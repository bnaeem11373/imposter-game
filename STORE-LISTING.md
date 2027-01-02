# Imposter: what to enter in the App Store and Google Play

These answers match the code and the policy of January 2, 2027. If the app starts to store or send anything new, change the code, `privacy.html` and this file together.

## Links

| Field | Value |
| --- | --- |
| Privacy policy | https://bnaeem11373.github.io/imposter-game/privacy.html |
| Terms (Apple: license agreement) | https://bnaeem11373.github.io/imposter-game/terms.html |
| Contact email | safarpolis@gmail.com |
| Support | https://bnaeem11373.github.io/imposter-game/support.html |
| Account deletion (Google) | https://bnaeem11373.github.io/imposter-game/support.html#delete |
| Child safety standards (Google, if asked) | https://bnaeem11373.github.io/imposter-game/terms.html#child-safety |
| Marketing | https://bnaeem11373.github.io/imposter-game/ |

## Listing

- Name: Imposter
- Subtitle (Apple, 30): Find the imposter. Party game
- Short description (Google, 80): Everyone knows the word but one. Talk, vote, and find the imposter.
- Keywords (Apple, 100): `party,word,spy,friends,group,voice,video,guess,bluff,secret,urdu,arabic`
- Category: Games: Party, Word (Apple) / Word (Google)
- Price: free, no purchases, no ads

Do not use names of other games or brands in the listing.

Description:

```
Everyone gets the same secret word. One player gets nothing and has to fake it.

Talk it over, listen closely, and vote. Can you find the imposter, or talk your way out when it is you?

- One phone: pass it around the table
- Online: make a room, share the code, and play with live voice and video
- Up to 10 players in a room
- 25 characters to wear
- English, Urdu and Arabic
- Add friends and invite them to your room
- Play without an account. No ads, no purchases
```

## Apple: App Privacy

Tracking: No. Third-party advertising: No. Data types:

- Contact Info: Name, Email Address - linked to the user, App Functionality
- Identifiers: User ID (handle and Google account number) - linked, App Functionality
- User Content: Other User Content (friends, character) - linked, App Functionality
- User Content: Customer Support (reports about players) - not linked, App Functionality
- Voice and video: not collected. They go live from player to player, encrypted, and are never stored.

## Google: Data safety

- Does the app collect user data: Yes. Does it share user data: No (only service providers and what the user chooses to show other players or friends)
- Encrypted in transit: Yes
- Users can ask for deletion: Yes, in the app and at the account deletion link above
- Personal info: Name, Email address, User IDs - collected, optional (only with an account), App functionality and Account management
- App activity: Other user-generated content (reports, friends) - collected, optional, App functionality and Fraud prevention, security
- Audio and video: not declared. Live calls are encrypted from device to device, which Google leaves out of the form.

Ads: No. Government, financial or health app: No. News app: No.

## Permissions

Microphone ("Talk with the players in your room") and camera ("Show yourself to the players in your room"). Both are off until the player turns them on.

## Age rating

- Target age: 13 and over. Do not tick any group under 13, and do not list it as made for children.
- User-generated content: Yes. Users can communicate: Yes, live voice and video with people who have the room code.
- Report, block, and a word filter for names: Yes
- Violence, nudity, drugs, strong language, gambling, contests: No
- Frightening content: Mild: a ghost and dark rooms (infrequent or mild horror or fear themes).
- Web browsing, purchases, location sharing: No
- If the result is lower than 13+, set 13+ by hand.

## Notes for the reviewer

Paste this, and give the test login in the review form, never here:

> Without an account: tap "One phone", add three names and start.
> Online: on device A tap "Online", type a name, tap "Create room". On devices B and C open the app, type a name and the 4-character code, tap "Join room". A round needs 3 players; three browser tabs at https://bnaeem11373.github.io/imposter-game/ work too.
> Report, mute and block: tap another player's tile. Remove a player: the host taps the tile, then "Remove from the room".
> Account: Friends, "Continue with Google". Delete it: Friends, the pencil next to your name, "Delete account".
>
> User content: there is a word filter on names, in-app reporting, blocking, removal by the host, and terms with no tolerance for abuse that users accept before they play online or sign in. We look at reports within 24 hours.

## Still needed before sending it in

- Sign in with Apple next to Google, for the iPhone version. Apple asks for it (guideline 4.8) and it needs a developer account.
- An iPhone and Android build of the app. Apple turns down apps that only open a website (guideline 4.2).
- Google Play: 12 testers for 14 days if the developer account is new and personal.
- Somebody who reads new reports every day. They are emailed to the contact address once a day when there are any. Set `handled` in the table `safety_reports` in Supabase when done, and delete the email within 6 months.
