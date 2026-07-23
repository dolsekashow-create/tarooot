export type TarotCard = {
  id: string
  name: string
  img: string
  message: string
}

export const CARD_BACK = '/cards/card-back.jpg'

export const CARDS: TarotCard[] = [
  {
    id: 'fool',
    name: 'الأحمق',
    img: '/cards/fool.png',
    message:
      'بداية جديدة كل خطوة بتاخدها دلوقتي هتفتحلك باب ما كنتش متخيله. اتبع قلبك من غير خوف من المجهول.',
  },
  {
    id: 'magician',
    name: 'الساحر',
    img: '/cards/magician.png',
    message:
      'كل الأدوات اللي محتاجها موجودة قدامك بالفعل. الوقت ده وقت الفعل مش الانتظار، ثق في قدرتك.',
  },
  {
    id: 'high-priestess',
    name: 'الكاهنة العليا',
    img: '/cards/high-priestess.png',
    message:
      'في حاجة جواك عارفة الإجابة قبل ما تسأل. استمع لحدسك أكتر من أي نصيحة من برا.',
  },
  {
    id: 'empress',
    name: 'الإمبراطورة',
    img: '/cards/empress.png',
    message:
      'مرحلة نمو وخصوبة في كل حاجة بتشتغل عليها. اللي بتزرعه دلوقتي هيثمر قريب.',
  },
  {
    id: 'emperor',
    name: 'الإمبراطور',
    img: '/cards/emperor.png',
    message:
      'محتاج تحط قواعد وحدود واضحة في حياتك. النظام دلوقتي هو اللي هيحميك.',
  },
  {
    id: 'hierophant',
    name: 'الحكيم',
    img: '/cards/hierophant.png',
    message:
      'تعليم أو نصيحة من حد أكبر منك في الخبرة هتغيرلك نظرتك. افتح دماغك للتعلم.',
  },
  {
    id: 'lovers',
    name: 'العشاق',
    img: '/cards/lovers.png',
    message:
      'قرار مهم بيتعلق بالقلب أو الشراكة قدامك. اختار بصدق مع نفسك مش بس عشان ترضي التاني.',
  },
  {
    id: 'chariot',
    name: 'العربة',
    img: '/cards/chariot.png',
    message:
      'إرادتك أقوى من أي عقبة قدامك دلوقتي. ركز على هدفك واتحرك بثقة للأمام.',
  },
  {
    id: 'strength',
    name: 'القوة',
    img: '/cards/strength.png',
    message:
      'القوة الحقيقية مش في العند، دي في الصبر والرحمة مع نفسك ومع الناس اللي حواليك.',
  },
  {
    id: 'hermit',
    name: 'الناسك',
    img: '/cards/hermit.png',
    message:
      'محتاج وقت لوحدك عشان تسمع صوتك الداخلي. الهدوء دلوقتي أهم من أي ضوضاء برا.',
  },
  {
    id: 'wheel-of-fortune',
    name: 'عجلة الحظ',
    img: '/cards/wheel-of-fortune.jpg',
    message:
      'دورة جديدة بتبدأ في حياتك، والحظ بيميل لصالحك. اتهيأ لتغيير مفاجئ لكن كويس.',
  },
  {
    id: 'justice',
    name: 'العدالة',
    img: '/cards/justice.jpg',
    message:
      'كل حاجة بتاخد نتيجتها العادلة قريب. كن صادق في قراراتك وهتاخد اللي يستاهله.',
  },
  {
    id: 'hanged-man',
    name: 'المشنوق',
    img: '/cards/hanged-man.jpg',
    message:
      'شوف الموقف من زاوية تانية خالص. أحياناً الوقفة والانتظار هي أذكى خطوة.',
  },
  {
    id: 'death',
    name: 'الموت',
    img: '/cards/death.jpg',
    message:
      'نهاية مرحلة عشان تبدأ مرحلة أجمل. سيب اللي خلص دوره بامتنان مش بحزن.',
  },
  {
    id: 'temperance',
    name: 'الاعتدال',
    img: '/cards/temperance.jpg',
    message:
      'التوازن هو مفتاح المرحلة الجاية. متستعجلش، امزج بين الصبر والفعل بحكمة.',
  },
  {
    id: 'devil',
    name: 'الشيطان',
    img: '/cards/devil.jpg',
    message:
      'في قيد إنت اللي حاططه على نفسك من غير ما تحس. الحرية أقرب مما تتخيل لو قررت.',
  },
  {
    id: 'tower',
    name: 'البرج',
    img: '/cards/tower.jpg',
    message:
      'تغيير مفاجئ هيهدم حاجة كنت متعلق بيها، لكنه هيبني مكانها أساس أقوى بكتير.',
  },
  {
    id: 'star',
    name: 'النجمة',
    img: '/cards/star.jpg',
    message:
      'بعد فترة تعب، الأمل بيرجع تاني. اتجاهك صح، استمر وثق في الطريق.',
  },
  {
    id: 'moon',
    name: 'القمر',
    img: '/cards/moon.jpg',
    message:
      'مش كل حاجة واضحة دلوقتي، وده طبيعي. سيب حدسك يوصلك من غير ما تخاف من الغموض.',
  },
  {
    id: 'sun',
    name: 'الشمس',
    img: '/cards/sun.jpg',
    message:
      'فرحة وطاقة إيجابية جايالك قريب أوي. استمتع باللحظة دي وشاركها مع اللي بتحبهم.',
  },
  {
    id: 'judgement',
    name: 'الحكم',
    img: '/cards/judgement.jpg',
    message:
      'صحوة أو قرار مصيري بيناديك. استجيب للنداء ده وهتلاقي نفسك في مكان أحسن بكتير.',
  },
  {
    id: 'world',
    name: 'العالم',
    img: '/cards/world.jpg',
    message:
      'مرحلة كاملة قربت تخلص بنجاح. احتفل بإنجازك قبل ما تبدأ الرحلة الجاية.',
  },
]
