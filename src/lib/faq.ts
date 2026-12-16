import { site } from "@/lib/i18n";

export type FaqItem = { question: string; answer: string };

export function productFaqs({ name, categoryName, locale }: { name: string; categoryName?: string; locale: string }): FaqItem[] {
  if (locale === "en") {
    return [
      {
        question: `What does the ${name} do?`,
        answer: `${name} is a packaging machine in the ${categoryName || "packaging machinery"} category manufactured by ${site.name}. It is designed for industrial production lines and is offered with a 2-year warranty.`,
      },
      {
        question: `How can I get a price quote for the ${name}?`,
        answer: `You can request a quote via the contact page, by phone at ${site.phone}, or on WhatsApp. Pricing depends on configuration and capacity requirements.`,
      },
      {
        question: `Is the ${name} covered by warranty?`,
        answer: `Yes, all ${site.name} machines come with a 2-year warranty.`,
      },
      {
        question: `Is the ${name} suitable for my product?`,
        answer: `Suitability depends on your product type and target capacity. Contact our team with your product details and we will recommend the right configuration.`,
      },
    ];
  }
  return [
    {
      question: `${name} ne işe yarar?`,
      answer: `${name}, ${site.name} tarafından ${categoryName || "paketleme makineleri"} kategorisinde üretilen bir paketleme makinesidir; endüstriyel üretim hatları için tasarlanmıştır ve 2 yıl garantilidir.`,
    },
    {
      question: `${name} için fiyat teklifi nasıl alınır?`,
      answer: `İletişim sayfasındaki formdan, ${site.phone} numaralı telefondan veya WhatsApp üzerinden teklif alabilirsiniz. Fiyat, makinenin konfigürasyonu ve kapasite ihtiyacına göre belirlenir.`,
    },
    {
      question: `${name} garantili mi?`,
      answer: `Evet, tüm ${site.name} makineleri 2 yıl garantilidir.`,
    },
    {
      question: `${name} benim ürünüm için uygun mu?`,
      answer: `Uygunluk; ürün tipinize ve hedef kapasitenize bağlıdır. Ürün bilgilerinizle bize ulaşırsanız doğru konfigürasyonu birlikte belirleriz.`,
    },
  ];
}

export function categoryFaqs({ name, count, locale }: { name: string; count: number; locale: string }): FaqItem[] {
  if (locale === "en") {
    return [
      {
        question: `How many ${name} models are available?`,
        answer: `There are currently ${count} machine model${count === 1 ? "" : "s"} in the ${name} category.`,
      },
      {
        question: `How much does a ${name} machine cost?`,
        answer: `Pricing varies by model, capacity and configuration. Request a quote via the contact page or WhatsApp for exact pricing.`,
      },
      {
        question: `Which ${name} model is right for me?`,
        answer: `The right model depends on your product type and required capacity. Share your product details with our team and we will recommend the most suitable machine.`,
      },
      {
        question: `Do ${name} machines have a warranty?`,
        answer: `Yes, all machines manufactured by ${site.name} are covered by a 2-year warranty.`,
      },
    ];
  }
  return [
    {
      question: `${name} kategorisinde kaç model var?`,
      answer: `Şu anda ${name} kategorisinde ${count} makine modeli bulunuyor.`,
    },
    {
      question: `${name} makinesi fiyatı ne kadar?`,
      answer: `Fiyat; modele, kapasiteye ve konfigürasyona göre değişir. Net fiyat için iletişim sayfasından veya WhatsApp üzerinden teklif isteyin.`,
    },
    {
      question: `Hangi ${name} modeli bana uygun?`,
      answer: `Doğru model; ürün tipinize ve ihtiyaç duyduğunuz kapasiteye bağlıdır. Ürün bilgilerinizi paylaşırsanız size en uygun makineyi öneririz.`,
    },
    {
      question: `${name} makineleri garantili mi?`,
      answer: `Evet, ${site.name} tarafından üretilen tüm makineler 2 yıl garantilidir.`,
    },
  ];
}
