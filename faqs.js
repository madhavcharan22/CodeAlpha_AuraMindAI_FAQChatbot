/**
 * Default FAQ Knowledge Bases
 * Contains pre-populated questions and answers for multiple product/topic categories
 */

const DEFAULT_FAQ_CATEGORIES = {
    ecommerce: {
        title: "AuraStore (E-Commerce)",
        icon: "🛍️",
        description: "Retail support, orders, tracking, refunds, and payment assistance.",
        suggestedQuestions: [
            "How can I track my order?",
            "What is your return policy?",
            "What payment methods do you accept?",
            "Do you ship internationally?"
        ],
        faqs: [
            {
                question: "How can I track my order?",
                answer: "You can track your order using the 'Track Order' link sent in your shipping confirmation email, or by logging into your account dashboard and viewing your 'Recent Orders'. All packages are shipped with tracking numbers updated within 24 hours."
            },
            {
                question: "What is your return policy?",
                answer: "We offer a 30-day return policy for all unused items in their original packaging. Returns are completely free! Refunds are processed and credited back to your original payment method within 5-7 business days after we receive your package."
            },
            {
                question: "Do you ship internationally?",
                answer: "Yes, we ship to over 50 countries worldwide. International shipping rates, duties, and delivery timelines are calculated at checkout based on your destination address. Delivery typically takes between 7 to 14 business days."
            },
            {
                question: "What payment methods do you accept?",
                answer: "We accept all major credit cards (Visa, MasterCard, American Express, Discover), PayPal, Apple Pay, Google Pay, and interest-free installments via Klarna or Afterpay."
            },
            {
                question: "Can I modify or cancel my order after placing it?",
                answer: "Orders are processed rapidly to ensure fast delivery. You can modify or cancel your order within 30 minutes of placing it by clicking 'Cancel Order' in your Order History page, or by contacting our customer support hotline immediately."
            }
        ]
    },
    cloud: {
        title: "Nebula Cloud (Tech/SaaS)",
        icon: "☁️",
        description: "Cloud compute, billing, REST APIs, custom routing, and SLA.",
        suggestedQuestions: [
            "How do I regenerate my API key?",
            "Why am I getting a rate limit error (429)?",
            "What is your uptime service level agreement (SLA)?",
            "How do I set up custom domain routing?"
        ],
        faqs: [
            {
                question: "How do I regenerate my API key?",
                answer: "To regenerate your API key, navigate to the Developer Console, click on 'API Credentials', select the key you want to modify, and click 'Regenerate Key'. Be sure to update your application environment variables immediately, as the old key will be deactivated instantly."
            },
            {
                question: "Why am I getting a rate limit error (429)?",
                answer: "A HTTP 429 status code indicates you have exceeded the allowable request limit for your API tier. Free tier accounts are limited to 60 requests per minute. To resolve this, implement caching on your end, introduce exponential backoff retries, or upgrade to a Pro tier plan in your Billing panel."
            },
            {
                question: "How is billing calculated for compute hours?",
                answer: "Compute usage is calculated per-second of active VM or serverless container execution, rounded up to the nearest millisecond. We compile your usage over each calendar month and charge your card on the 1st. Paused instances do not incur compute charges, though storage reserves remain active."
            },
            {
                question: "What is your uptime service level agreement (SLA)?",
                answer: "We guarantee a monthly uptime of 99.99% for our core production services. In the rare event of server degradation or outages, billing service credits are applied automatically to your balance in step-wise percentages corresponding to the downtime window."
            },
            {
                question: "How do I set up custom domain routing?",
                answer: "Add a CNAME record at your DNS provider pointing to 'domains.nebulacloud.net'. Next, open the Nebula Dashboard, click on 'Domain Settings', and add your custom domain. SSL/TLS certificates will be provisioned automatically within 10 minutes and renewed for free."
            }
        ]
    },
    smarthome: {
        title: "Lumina Home (Smart IoT)",
        icon: "🏠",
        description: "Smart bulbs, bridge hubs, automation setups, and pairing guides.",
        suggestedQuestions: [
            "Why is my smart bulb not connecting to Wi-Fi?",
            "Does Lumina work with Apple HomeKit and Google Home?",
            "How do I create a custom automation schedule?",
            "How do I reset my Lumina Smart Bridge?"
        ],
        faqs: [
            {
                question: "Why is my smart bulb not connecting to Wi-Fi?",
                answer: "Lumina smart bulbs operate exclusively on the 2.4GHz Wi-Fi band. Ensure your phone is connected to 2.4GHz during setup. Keep the bulb within 25 feet of the router, double check your Wi-Fi password, and try resetting the bulb by turning the light switch off/on 5 times rapidly."
            },
            {
                question: "How do I create a custom automation schedule?",
                answer: "Open the Lumina Home app, tap the 'Automations' tab, click the '+' button, and choose 'Schedule'. Set the time parameters (or choose local Sunset/Sunrise), select the smart devices you want to include, and configure the actions (e.g. adjust brightness to 30%, toggle colors, or turn off)."
            },
            {
                question: "Does Lumina work with Apple HomeKit and Google Home?",
                answer: "Yes, all modern Lumina devices are Matter-certified and integrate seamlessly with Apple HomeKit, Google Assistant, Amazon Alexa, and Samsung SmartThings. You can pair them instantly using the QR code printed on the physical device or in the packaging."
            },
            {
                question: "How do I reset my Lumina Smart Bridge to factory settings?",
                answer: "Locate the pinhole reset button on the back of your Lumina Smart Bridge. Using a paperclip or SIM card tool, press and hold the button for 10 seconds. The LED ring will blink red, confirming the factory reset. Note that this wipes all current sub-device pairings."
            },
            {
                question: "What should I do if my smart switch is unresponsive?",
                answer: "Verify your home circuit breaker isn't tripped. If power is on but the switch doesn't reply in-app, pull the physical 'air-gap switch' tab at the bottom of the switch casing outward for 5 seconds, then push it back in to power cycle the device's microchip."
            }
        ]
    }
};

// Export for browser
if (typeof window !== "undefined") {
    window.DEFAULT_FAQ_CATEGORIES = DEFAULT_FAQ_CATEGORIES;
}
