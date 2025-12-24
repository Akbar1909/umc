"use client";
import { NextIntlClientProvider, IntlErrorCode } from "next-intl";

const LocaleProvider = ({ children, locale = "uz", messages = {} }) => {
  const handleIntlError = (error) => {
    // Suppress only the MISSING_MESSAGE error
    if (error.code === IntlErrorCode.MISSING_MESSAGE) {
      return; // Returning nothing suppresses the error
    }
    // Log other errors if needed
    console.error(error);
  };

  return (
    <NextIntlClientProvider
      onError={handleIntlError}
      messages={messages}
      locale={locale}
    >
      {children}
    </NextIntlClientProvider>
  );
};

export default LocaleProvider;
