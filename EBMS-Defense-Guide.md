# EBMS defense guide

Slides ki file `ebms_slides.pptx` hai. Is mein 20 slides hain. Font sirf Calibri hai. Rang sirf navy aur white hai. Non-functional wali slide hata di gayi hai. Tools aur limitations end par hain. Liveness wala card nahi hai.

Canva ya Claude ke template mein is file ko merge mat karna. Theme pehle se ek jaisa hai. PowerPoint mein seedha `ebms_slides.pptx` khol kar Slide Show chalao. Canva mein upload karoge to diagrams toot sakte hain.

## Sir ke sawal, seedha jawab

### User login ya register kare to screen kya hogi?

Public sign-up se jo account banta hai us ka role `user` hota hai. Woh login ke baad apne dashboard par jata hai. Us screen par us ka apna session hota hai: face enroll karna, aur apni monitoring. Woh doosre students ke logs, alerts, ya suspicious frames nahi dekhta. Admin wale pages us ke liye band hain.

### Admin organization code se apne logon ke liye system use kare to screen kya hogi?

Admin public form se nahi banta. Uska account pehle se admin role ke sath hota hai. Login par woh `/admin` par jata hai. Wahan teen hisse hain: overview, logs, aur suspicious frames. Students sign up karte waqt organization code likhte hain, maslan `COMSATS`. Khali chhorne par bhi code `COMSATS` save hota hai. Yeh code password nahi hai. Yeh group ka naam hai.

Professor students ko site de, code `COMSATS` likhwaye, face enroll karwaye, aur extension lagwaye. Khud admin login se events dekhe.

Yeh baat khud bol dena: code alag database nahi banata. Jis ke paas admin password hai woh dashboard khol sakta hai. Password `bcrypt` hash hai, is liye database se password parha nahi ja sakta.

### Extension hai? Teen tabs khuli hon aur sir uth kar chale jayein to kya lock hoga?

Haan, Chrome extension use ho rahi hai. Woh har 10 second par ek frame leti hai.

Code mein lock **sirf us Chrome tab par** jata hai jo us waqt saamne khuli ho. `active tab` query hai. Agar COMSATS portal saamne hai aur doosri tabs peeche hain, to overlay usi saamne wali tab par aayega. Baqi tabs usi message se ek sath cover nahi hoti.

**Poora computer lock nahi hota.** Extension Windows ko band nahi kar sakti. Yeh Chrome ke andar ka cover hai. Is liye koi aur banda dusri tab, ya Windows ki dusri application, khol sakta hai jab tak woh Chrome ki saamne wali tab par na aa jaye. Yeh limitation slide 18 par bullet hai. Isi ko bolo.

Teen failed checks ke baad session lock ka message bhi usi active tab par jata hai, aur monitoring ruk jati hai.

### Peeche admin kon hoga, usay kaise pata chalega?

Admin woh shakhs hai jis ke account ka role admin hai. Naya student signup admin nahi banata. Event MongoDB mein save hota hai: match, mismatch, no face, login, logout. Admin jab dashboard kholta hai to logs aur, agar frame save hui ho, suspicious frame dekhta hai. Woh us waqt har student ke monitor ke peeche khara nahi hota. Usay record se pata chalta hai.

## Slide 1 — Title

Assalam o alaikum. Hum Muhammad Saqib aur Waqas Ali hain. Supervisor Waseem Akram sahib hain. COMSATS Vehari. Project Efficient Biometric and Monitoring System hai. Login ke baad bhi laptop ka webcam yeh dekhta hai ke wahi banda baitha hai ya nahi.

## Slide 2 — Order

Pehle masla, phir paanch objectives, phir actors. Design mein pehle architecture, us ke baad use case aur baqi diagrams. End par tools, phir limitations, phir conclusion.

## Slide 3 — System kya hai

Yeh web system hai. Extension har 10 second par ek frame leti hai. Extra camera nahi chahiye. Galat face ya khali kursi par jo tab saamne hai woh cover hoti hai. Do actors hain: user kaam karta hai, admin events dekhta hai.

## Slide 4 — Problem

Password ek dafa check hota hai. Banda uth kar chala jaye to page khuli rehti hai. Doosra banda parh sakta hai. Windows ka idle lock kai minute baad aata hai. Humein wahi webcam chahiye jo laptop par pehle se hai.

## Slide 5 — Purane systems

Password baad mein andha hai. Fingerprint ko alag sensor chahiye aur woh bhi sirf login par hai. Idle timer der se chalta hai. CCTV record karti hai, account lock nahi karti.

## Slide 6 — Comparison

Table seedha parho. EBMS har 10 second, built-in webcam, aur lock sirf active Chrome tab ka hai. Baqi char tareeqe ya to ek dafa check karte hain, ya lock karte hi nahi.

## Slide 7 — Five objectives

Ek, har 10 second check. Do, active tab cover ho jab face jaye ya badle. Teen, video nahi, 128 numbers. Char, admin events aur failed frame dekhe. Paanch, enrollment ek frame se.

## Slide 8 — Actors

User classes mat kehna. Sir ne kaha tha actor. User sign up karta hai, apna dashboard dekhta hai, extension us ke kaam ke dauran chalti hai. Admin alag account se aata hai. Woh overview, logs aur suspicious frames dekhta hai. User woh pages nahi khol sakta. Organization code group ka naam hai, doosra password nahi.

## Slide 9 — Functions

User: register, code, face enroll, login, camera ek dafa allow, phir kaam. Admin: overview, logs, failed frame, users ki list. Normal user in routes par refuse hota hai.

## Slide 10 — Architecture

Yeh design ki pehli slide hai. Browser, phir Node API, phir Flask, phir MongoDB. Browser seedha Python ko nahi bulata. Node JWT se login sambhalta hai aur MongoDB se vector nikalta hai.

## Slide 11 — Use case

Boundary ke bahar do actors hain, User aur Admin. User register, login, enrol aur apna dashboard karta hai. Admin logs aur failed frame dekhta hai. Verify face, lock ko include karta hai. Matlab lock alag khayal nahi, verify ke fail hone par.

## Slide 12 — Activity

Login, password, zarurat ho to enrol, phir har 10 second ek frame. Distance 0.6 se kam ho to tab khuli rehti hai aur timer dobara chalta hai. Na ho, ya face na mile, to active tab cover hoti hai aur event save hota hai.

## Slide 13 — Sequence

Har actor is ek diagram par hai. User extension mein login karta hai. Extension har 10 second frame Node ko deti hai. Node MongoDB se vector parhta hai aur Flask se compare karwata hai. Flask match, mismatch ya no face kehta hai. Node active tab cover karne ko kehta hai. Wahi event admin ke dekhnay ke liye save hota hai.

## Slide 14 — State

Sirf ek heading hai. Active se har 10 second Verifying. Match par wapas Active. No match par Tab covered. Enrolled face wapas aaye to Active. Logout par Terminated, chahe pehle active ho ya tab covered.

## Slide 15 — DFD

Rectangle actor hai. Circle process hai. Open bar data store hai. Login D1 Users mein likhta hai. Face ka vector D2 hai. Fail par tab cover hoti hai aur event D3 mein likha jata hai. Admin D3 parhta hai. Browser khud MongoDB mein nahi likhta.

## Slide 16 — ERD

Diagram upar se neeche hai. User ke andar username, email, password hash, role, aur organization code hai. Neeche teen cheezein hain. Ek user ka ek facial encoding hai, 128 numbers. Usi user ke kai events ho sakte hain. Kai failed frames bhi ho sakti hain. Relationship diamonds par 1 aur N likha hai.

## Slide 17 — Tools

End ke qareeb. Frontend React, Vite, Tailwind, Chrome extension. Backend Node, Express 5, JWT, Socket.io. Engine Python, Flask, OpenCV, dlib. Data MongoDB Atlas, password bcrypt. Path wahi hai: extension, Node, Flask, MongoDB.

## Slide 18 — Limitations

Bullets hain, cards nahi. Boundaries ka alag title nahi. Liveness ka card nahi.

Andhera ya ghooma hua chehra check ko gira sakta hai. Cover sirf saamne wali Chrome tab par hai. Poora computer is liye lock nahi hota ke extension Windows ko band nahi kar sakti. Organization code sirf naam hai. Accuracy ka jhoota percent nahi dena. Rule yeh hai ke distance 0.6 se kam ho.

## Slide 19 — Conclusion

Check login ke baad bhi har 10 second chalti hai. Match 128 numbers se hai. User aur admin ki screens alag hain. Active tab cover hoti hai. Aage Windows-level lock aur admin ko seedha alert ho sakta hai.

## Slide 20 — Thank you

Shukriya. Sawal. Naam aur supervisor dobara agar zarurat ho.
`ebms_slides.pptx` ab 20 slides ki hai, aur bolne ki poori script `EBMS-Defense-Guide.md` mein hai. PowerPoint mein seedha yeh file khol kar Slide Show chalao.

Canva ya Claude ke template mein is file ko merge mat karna. Theme pehle se ek hai: har slide par sirf Calibri, navy aur white. Canva mein upload karoge to use case, state, DFD aur ERD ki lines toot jati hain. Naya template lagane ki zaroorat nahi.

Sir ki corrections deck mein lag chuki hain.

- “User classes” hata diya. Slide 8 par do actors hain: User aur Admin, alag roles ke sath.
- Pehle architecture hai, us ke baad use case, activity, sequence, state, DFD, phir vertical ERD.
- Tools slide 17 par hain. Limitations slide 18 par hain, sirf “System limitations”. Boundaries ka title nahi.
- Non-functional wali slide nahi hai. Liveness wala card nahi hai. Baqi text cards ki jagah bullets mein hai.
- Objectives exactly paanch hain. Sequence diagram par User aur Admin dono hain.
- DFD par stores D1 Users, D2 Vectors, D3 Events hain. ERD upar se neeche hai: User, phir encoding, events aur suspicious face.

## Bolne ka order

1. Title
2. Aaj kya cover hoga
3. System kya hai
4. Problem
5. Purane systems
6. Comparison table
7. Paanch objectives
8. Actors aur roles
9. User aur Admin ke functions
10. Architecture
11. Use case
12. Activity
13. Sequence
14. State transition
15. Level 1 DFD
16. ERD
17. Tools
18. Limitations
19. Conclusion
20. Thank you

Har slide ka bolne wala paragraph guide file mein hai. Neeche wahi jawab hain jo sir ne poochhe thay. Inhein isi lafz mein bolo.

## User login ya register kare to screen kya hogi?

Public sign-up se account ka role user hota hai. Login ke baad woh apne dashboard par jata hai. Us screen par woh apna face enroll karta hai aur apni monitoring chalti hai. Woh doosre logon ke logs, alerts ya suspicious frames nahi dekhta. Admin wale pages us ke liye band hain.

## Koi banda user bankar aaye to us ki screen kya hogi?

Wahi user dashboard. Extension usi session par har 10 second ek frame leti hai. Galat face ya khali kursi par jo Chrome tab saamne khuli ho, usi par cover aata hai.

## Admin organization code se kai logon ke liye system chalaye to us ki screen kya hogi?

Admin public form se nahi banta. Uska account pehle se admin role ke sath ready hota hai. Login par woh admin screen par jata hai. Wahan teen hisse hain: overview, logs, aur suspicious frames.

Students sign up karte waqt organization code likhte hain, maslan COMSATS. Khali chhor dein to bhi COMSATS save hota hai. Yeh code password nahi hai. Yeh group ka naam hai. Alag database nahi banta. Jis ke paas admin password hai woh dashboard khol sakta hai. Password bcrypt hash hai, is liye database se parha nahi ja sakta.

## Extension hai? Teen tabs khuli hon aur banda uth kar chala jaye to kya lock hoga?

Haan, Chrome extension use ho rahi hai. Woh har 10 second par ek frame leti hai.

Lock sirf us Chrome tab par aata hai jo us waqt saamne khuli ho. Agar COMSATS portal saamne hai, doosri tab par software house ka portal peeche hai, to cover sirf saamne wali tab par aayega. Peeche wali tabs usi waqt cover nahi hoti.

Poora computer is liye lock nahi hota ke extension Windows ko band nahi kar sakti. Yeh Chrome ke andar ka cover hai. Koi aur banda dusri application khol sakta hai jab tak woh Chrome ki saamne wali tab par na aa jaye. Teen failed checks ke baad monitoring ruk jati hai, aur woh message bhi usi active tab par jata hai. Yeh limitation slide 18 ki teesri bullet hai.

## Peeche admin kon hoga, usay kaise pata chalega?

Admin woh shakhs hai jis ke account ka role admin hai. Naya student signup admin nahi ban sakta. Match, mismatch, no face, login aur logout MongoDB mein event ban kar save hote hain. Admin us waqt har monitor ke peeche khara nahi hota. Jab woh admin dashboard kholta hai, logs aur saved failed frame se usay pata chalta hai.

Accuracy ka koi percent mat bolna. Rule yeh hai: distance 0.6 se kam ho to match.