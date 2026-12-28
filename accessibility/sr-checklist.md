# Screen reader checklist

Done by a person before every minor release. Record each element as `pass`, `fail` or `known issue` in `results/<version>.json`.

| Screen reader | Browser and system            | Required |
| ------------- | ----------------------------- | -------- |
| VoiceOver     | Safari on current macOS       | yes      |
| VoiceOver     | Safari on current iOS         | yes      |
| NVDA          | Firefox and Chrome on Windows | yes      |
| TalkBack      | Chrome on current Android     | yes      |
| JAWS          | Chrome on Windows             | optional |

Run `pnpm build && pnpm site`, serve `_site`, and open the page of each element under `/components/`.

## Every element

1. Reading mode and Tab reach it. Name, role and state match the Accessibility section of its page.
2. A state change is announced: toggle, selected option, tab, opened accordion, finished progress.
3. On touch, swiping reaches every control and a double tap activates it. Nothing is an unnamed "button".
4. The built-in strings are spoken in English; dates and numbers follow the closest `lang`.

## Some elements

- `bb-input`: description and error are read once; the error is read when it appears.
- `bb-textarea`: the same, and the counter is read with the description.
- `bb-alert`: the kind and the text are read; a live one is read when it appears.
- `bb-avatar`: name and status are read once; a group reads its name and how many more there are.
- `bb-chip`: the remove button is read with the text of its chip; the focus lands on the next one.
- `bb-kbd`: symbols are read as key names.
- `bb-masked-input`: the number is read as it is written; the network of the card is read after it.
- `bb-password-input`: the strength is announced when it changes; each rule is read with "done" or "missing".
- `bb-pin-input`: one input, read once with its name; pasting a code reads the whole code.
- `bb-phone-input`: the button is read with country and dial code; the list reads each country with its dial code.
- `bb-country-select`: countries are read by name in the language of the page, without the flag.
- `bb-tag-input`: adding and removing a tag is announced; each remove button is read with its tag.
- `bb-pagination`: pages are read as "Page 3"; the current one is said to be current.
- `bb-breadcrumbs`: the landmark is announced with its name; the last entry is read as the current page.
- `bb-stepper`: each step is read with its name and done, current or has an error.
- `bb-calendar`: each day is read in full with today, start or end; the grid has one tab stop.
- `bb-date-picker`: the button opens a dialog; after a choice the focus is back on the button and the field has the date.
- `bb-color-picker`: the button opens a dialog; the area reads saturation and brightness.
- `bb-rating`: each star is read as "3 stars"; the read-only one as "3.5 out of 5".
- `bb-marquee`: the entries are read once, in order; the button says Pause or Play.
- `bb-toolbar`: the toolbar is announced with its name; toggle buttons say pressed or not.
- `bb-carousel`: the region is a carousel; each slide says its number.
- `bb-command`: the marked command is read while typing; the number of results is announced.
- `bb-tree`: each entry says its level, open or closed, and chosen.
- `bb-sortable`: each handle is named by its entry; picking up, moving and dropping are announced.
- `bb-table`: the table has a name; sorted columns say their direction; each checkbox names its row.
- `bb-copy-button`: "Copy, button"; after a press the status says "Copied".
- `bb-download-button`: "Download, button"; the status says "Downloading", then "Downloaded".
- `bb-context-menu`: the menu key opens "File, menu" with the first entry; after Escape the focus is on the area.
- `bb-tour`: "Welcome, dialog, Four stops, one minute", then "Next, button"; Next reads the heading and text of the next step; closing returns focus.
- `bb-board`: "Roastery, group", "To do, list, 3 items", "Move Order beans, button"; picking up, moving and dropping say the column and the place.
- `bb-audio`: "Music box, group", "Play, button", "Position, slider, 0 seconds of 12 seconds".
- `bb-hover-card`: "Maya Lin, link"; the next Tab goes into the card: "Maya Lin, group".
- `bb-countdown`: "Time left: 0 days 0 hours 1 minute 30 seconds, timer"; the end is announced once.
- `bb-signature`: "Signature, group", "Signature: empty, image", "Or type your name, edit text", "Undo, button, dimmed".
- `bb-code`: "hello.js, group", then the code line by line without the numbers, then "Copy, button".
- `bb-qr-code`: "QR code: https://example.com, image".
- `bb-timeline`: "Order, list, 3 items"; the second heading says "On its way, now".
- `bb-stat`: "Orders, 1,284, Up 12%".
- `bb-chat-bubble`: "Maya, The parcel is here!, 09:41"; with `typing` "Writing".
- `bb-compare`: "Room before and after, slider, 50%".
- `bb-indicator`: "Inbox, button", then "3 unread messages".
- `bb-list`: "Settings, list, 3 items"; "Profile, Name, picture and address, current, link".
- `bb-navbar`: "Shop, navigation", "Coffee, current page, link"; narrow: "Menu, collapsed, button".
- `bb-footer`: "Content information", then "Shop, group" and its links.
- `bb-scrollspy`: "On this page, navigation", "Beans, current location, link".
- `bb-range-slider`: "Price, group", "Lowest, slider, 20", "Highest, slider, 80".
- `bb-empty-state`: heading and text are read in order, then the buttons.
- `bb-field-group`: entering the first field says "Delivery address, group" and the description.
- `bb-sidebar`: "Shop, navigation", "Orders, current page, link"; folded, the names stay.
- `bb-time-picker`: "Start, edit text, 09:30"; the button says "Choose a time"; every column says its name and the chosen entry.
- `bb-combobox`: name and role are read; typing reads how many options are left, the arrow keys read each option, picking one reads its label.
- `bb-file-drop`: label and prompt are read; after adding files their number is read, a refused file is read with its reason, each remove button names its file.
- `bb-number-field`: name, value and limits are read; an arrow key or a button reads the new value once, not the rolling digits.
- `bb-slider`: name, value with its unit and the limits are read; each arrow key reads the new value once.
- `bb-dialog`: opening moves focus inside, the heading is the name, the page behind is unreachable, closing returns focus.
- `bb-lightbox`: the link opens "Photos, dialog"; an arrow says "2 of 3" and the text of the picture; closing goes to the link of that picture. The slideshow does not read its slides.
- `bb-cropper`: "Crop the picture, group", then "Horizontal position, slider, 50 percent"; arrows move the frame and say the new place; the zoom is a slider with a name; Rotate, Flip and Reset are buttons.
- `bb-annotate`: "Mark up the picture, group"; the tools, colors and lines are radio buttons; "Add to the middle: Arrow" puts one there and says "Arrow, 1 of 1"; arrows move it, Delete removes it.
- `bb-hotspots`: "Points on the picture, group"; each `bb-hotspot` in it is a button, "Table lamp, $48, collapsed", that opens a dialog of that name; Escape closes it and goes back to the point. With `placing`, arrows move a point and its new place is said.
- `bb-form-builder`: "Form builder, group"; a field in the palette is a button and says "Added: Email"; a field in the form says "Edit Your email, Email, toggle button"; its handle moves it like in `bb-sortable`; Delete says "Deleted: Your email".
- `bb-form-view`: the title is the name of the form; Send with something missing goes to the first wrong field, whose message is read.
- `bb-video`: each button has a name that says what it does now; the time is read as "12 seconds of 3 minutes" when the arrows move it, and not while the video plays.
- `bb-bar-chart`, `bb-line-chart`, `bb-donut-chart`: the table with the numbers is read; the arrows on the chart say each label with its numbers; the names in the legend say whether they are on.
- `bb-drawer`: the same as `bb-dialog`; with `non-modal` the page behind stays reachable.
- `bb-menu`: the trigger says it opens a menu and whether it is open; items are read with their position, a checkbox item with its state; Escape returns to the trigger.
- `bb-popover`: opening moves focus to the named panel; tabbing past its content closes it and goes on in the page.
- `bb-toast`: a normal toast is read without moving focus, an error toast interrupts, the close button is reachable.
- `bb-select`: options, position ("2 of 5") and selection are announced; typing the first letters finds the option.
