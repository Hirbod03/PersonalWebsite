// The café screen from SomeView, and what the app says about each part of it. The text, the code and the
// positions all come from the app: CafePart.swift, LessonLibrary.swift and a render of CafeView.

// The size of the screen in points. The boxes below are [left, top, width, height] in the same points.
export const SCREEN = { width: 402, height: 806 };

export const PARTS = [
  {
    id: 'title',
    label: 'the title',
    box: [28, 41, 236, 53],
    component: 'Text',
    summary: 'Shows words that people read but don\'t edit.',
    reason: 'The large title style makes this the first thing you read. It also grows if you\'ve set larger text in Settings.',
    code: `Text("Good morning")
    .font(.largeTitle.bold())`,
  },
  {
    id: 'icon',
    label: 'the cup',
    box: [310, 42, 64, 50],
    component: 'Image & SF Symbols',
    summary: 'Shows a photo, an illustration or a system icon.',
    reason: 'This cup is an SF Symbol from Apple\'s icon library, so no image file was needed. It\'s only decoration, because Apple doesn\'t allow symbols in logos or app icons.',
    code: `Image(systemName: "cup.and.saucer.fill")
    .font(.largeTitle)`,
  },
  {
    id: 'lastOrder',
    label: 'the last order',
    box: [28, 106, 346, 40],
    component: 'ProgressView',
    summary: 'Shows that work is under way.',
    reason: 'The café knows that 2 of your 3 drinks are ready, so it shows a bar. A spinner would hide how much is left.',
    code: `ProgressView("2 of 3 drinks ready",
             value: 2, total: 3)`,
  },
  {
    id: 'search',
    label: 'the search',
    box: [28, 173, 346, 34],
    component: 'TextField',
    summary: 'Lets people type a line of text.',
    reason: 'You could be looking for anything, so you can type. It only filters the drinks, so it sits right above them. To search a whole screen, use .searchable, which adds the system\'s own search field.',
    code: `HStack {
    Image(systemName: "magnifyingglass")
    TextField("Search drinks", text: $search)
}`,
  },
  {
    id: 'temperature',
    label: 'hot or iced',
    box: [28, 222, 346, 43],
    component: 'Picker',
    summary: 'Chooses one option from a set.',
    reason: 'There are two short options and only one applies. The segmented style shows both without an extra tap.',
    code: `Picker("Temperature", selection: $isIced) {
    Text("Hot").tag(false)
    Text("Iced").tag(true)
}
.pickerStyle(.segmented)`,
  },
  {
    id: 'drinks',
    label: 'the drinks',
    box: [28, 277, 346, 102],
    component: 'LazyVGrid',
    summary: 'Lays items out in columns, as in the Photos app.',
    reason: 'People recognize drinks by their look, so tiles beat rows of text. The columns adapt to the screen width.',
    code: `LazyVGrid(columns: [GridItem(.adaptive(minimum: 100))]) {
    ForEach(drinks) { drink in
        DrinkTile(drink: drink)
    }
}`,
  },
  {
    id: 'size',
    label: 'the size',
    box: [28, 407, 346, 32],
    component: 'Picker',
    summary: 'Chooses one option from a set.',
    reason: 'Only one size applies, and most people leave it alone. The menu style shows the current choice and tucks the others away until it\'s tapped.',
    code: `Picker("Size", selection: $size) {
    Text("Small").tag("Small")
    Text("Medium").tag("Medium")
    Text("Large").tag("Large")
}
.pickerStyle(.menu)`,
  },
  {
    id: 'quantity',
    label: 'the quantity',
    box: [28, 459, 346, 32],
    component: 'Stepper',
    summary: 'Nudges a number up or down with − and +.',
    reason: 'Most people order one or two. Small, exact changes are what a stepper is good at.',
    code: `Stepper("Quantity: \\(quantity)",
        value: $quantity, in: 1...10)`,
  },
  {
    id: 'extraShot',
    label: 'the extra shot',
    box: [28, 511, 346, 32],
    component: 'Toggle',
    summary: 'Switches one setting on or off.',
    reason: 'You either want the extra shot or you don\'t. It\'s a true on/off choice, and a switch belongs in a row of a list or form, like this one.',
    code: `Toggle("Extra shot", isOn: $extraShot)`,
  },
  {
    id: 'sweetness',
    label: 'the sweetness',
    box: [28, 559, 346, 74],
    component: 'Slider',
    summary: 'Picks a value from a range by dragging.',
    reason: '“About this sweet” is a feeling and not a figure, so dragging works well.',
    code: `Slider(value: $sweetness, in: 0...1) {
    Text("Sweetness")  // for VoiceOver
}`,
  },
  {
    id: 'pickup',
    label: 'the pick-up time',
    box: [28, 645, 346, 48],
    component: 'DatePicker',
    summary: 'Chooses a date, a time or both.',
    reason: 'It only offers times from now on, so you can\'t order a coffee for this morning.',
    code: `DatePicker("Pick up", selection: $pickup,
           in: Date.now...,
           displayedComponents: .hourAndMinute)`,
  },
  {
    id: 'order',
    label: 'the order button',
    box: [28, 717, 346, 62],
    component: 'Button',
    summary: 'Runs an action when someone taps it.',
    reason: 'It\'s the only prominent button on the screen, so there\'s no doubt about the main action.',
    code: `Button("Place order") { placeOrder() }
    .buttonStyle(.borderedProminent)`,
  },
];
