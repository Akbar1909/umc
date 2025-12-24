import { lazy, string, object, number, array, ref } from "yup";

import { cleanPhoneNumber, extractNumbers, removeSpaces } from "@/utils/common";

import { useTranslations } from "next-intl";

const useAppValidations = () => {
  const t = useTranslations();
  const getSelectValidation = () =>
    lazy((output) =>
      typeof output === "object"
        ? output == null
          ? string().required(t("Majburiy maydon"))
          : object().shape({
              label: string().required(t("Majburiy maydon")),
              value: string().required(t("Majburiy maydon")),
            })
        : string().required(t("Majburiy maydon")).nullable()
    );

  const getPhoneNumberValidation = () =>
    string()
      .transform((value) =>
        value === undefined ? "" : cleanPhoneNumber(value)
      )
      .required(t("Majburiy maydon"))
      .min(12, t("Phone number must be at least 12 characters"));

  const getPassportValidation = () =>
    string()
      .transform((value) => (value ? value.toUpperCase() : ""))
      .required(t("Passport number is required"))
      .matches(
        /^[A-Z]{2}\d{7}$/,
        t(
          "Passport number must be in the format AB1234567 (two letters followed by seven digits)"
        )
      )
      .min(9, t("Passport number must be at least 9 characters"));

  const getEmailValidation = () =>
    string().email(t("Yaroqsiz email")).required(t("Majburiy maydon"));

  const getNumberValidation = () =>
    number()
      .transform((value, originalValue) => {
        if (typeof originalValue === "string") {
          const parsed = parseFloat(
            removeSpaces(originalValue).replace(",", ".")
          );

          return isNaN(parsed) ? undefined : parsed;
        }
        return originalValue === "" ? undefined : value;
      })
      .required(t("Majburiy maydon"))
      .typeError(t("Faqat raqam kiritishingiz kerak"));
  const getStringValidation = () =>
    string()
      .test(
        "not-empty",
        t("Majburiy maydon"),
        (value) => value !== undefined && value.trim() !== ""
      )
      .required(t("Majburiy maydon"))
      .typeError(t("Faqat matn kiritishingiz kerak"));

  const getMinNumberValidation = (
    min: number = 0,
    { typeErrorMsg = "" }: { typeErrorMsg?: string } = {}
  ) =>
    number()
      .transform((value, originalValue) => {
        return originalValue === "" ? undefined : value;
      })
      .required(t("Majburiy maydon"))
      .min(min, t("Kamida bo'lishi kerak", { MIN: min }))
      .typeError(typeErrorMsg || t("Faqat raqam kiritishingiz kerak"));

  const getNumberMaskedValidation = (
    min: number = 0,
    { typeErrorMsg = "" }: { typeErrorMsg?: string } = {}
  ) =>
    string()
      .transform((value, originalValue) => {
        return originalValue === "" ? undefined : extractNumbers(value);
      })
      .required(t("Majburiy maydon"))
      .min(min, t("ta raqam", { MIN: min }))
      .typeError(typeErrorMsg || t("Yaroqli ma'lumot kiriting"));

  const getMinMaxNumberValidation = (min = 1, max = 100) =>
    number()
      .transform((value, originalValue) => {
        if (typeof originalValue === "string") {
          const parsed = parseFloat(
            removeSpaces(originalValue).replace(",", ".")
          );
          return isNaN(parsed) ? undefined : parsed;
        }
        return originalValue === "" ? undefined : value;
      })
      .required(t("Majburiy maydon"))
      .min(min, t("Minimum bo'lishi kerak", { NUMBER: min }))
      .max(max, t("Maksimum bo'lishi kerak", { NUMBER: max }));

  const getPinflValidation = () =>
    string()
      .transform((value) => value.replace(/_/g, "")) // Remove underscores from the value
      .matches(/^\d+$/, t("Faqat raqam kiritilishi kerak")) // Only digits allowed after removing underscores
      .length(14, t("JSHSHIR uzunligi 14 ta bo'lishi kerak")) // Total length must be 14 valid digits
      .required(t("Majburiy maydon"));

  const getTinValidation = () =>
    string()
      .transform((value) => value.replace(/_/g, "")) // Remove underscores from the value
      .matches(/^\d+$/, t("Faqat raqam kiritilishi kerak")) // Only digits allowed after removing underscores
      .length(9, t("STIR uzunligi 9 ta bo'lishi kerak")) // Total length must be 14 valid digits
      .required(t("Majburiy maydon"));

  const getTinOrPinflValidation = () =>
    string()
      .required(t("Majburiy maydon"))
      .matches(/^\d+$/, t("Faqat raqam kiritilishi kerak"))
      .test(
        "len",
        t("STIR/JSHSHIR 9 yoki 14 ta belgina iborat bo'ladi"),
        (val) => val.length === 9 || val.length === 14
      );

  // TODO dynamic qilish kerak
  const getMaxTextValidation = () =>
    string()
      .transform((value) => (value === undefined ? "" : value.trim())) // Handle undefined and trim the input value
      .required(t("Majburiy maydon")) // Required validation
      .max(1000, t("1000 ta dan ortiq element kiritib bo'lmaydi"));

  const getFileListValidation = () =>
    array()
      .required(t("You must upload at least one file"))
      .min(1, t("At least one file is required"));
  // // .test(name, 'You can upload at least one file', (files) => {
  // //     return files?.length < 0; // Maximum number of files
  // // })
  // .of(
  //     mixed()
  //         .test(name, 'Each file must be less than 5MB.', (file) => {
  //             return file ? file?.size <= 5 * 1024 * 1024 : true; // Validate file size
  //         })
  // );

  const getFileValidation = () =>
    object({
      name: string().required(t("Majburiy maydon")),
      fileGuid: string().required(t("Majburiy maydon")),
    });

  const getPasswordValidation = () =>
    string()
      .required(t("Password is required"))
      .matches(
        /[A-Z]/,
        t("Password must contain at least one uppercase letter")
      )
      .matches(
        /[a-z]/,
        t("Password must contain at least one lowercase letter")
      )
      .matches(/\d/, t("Password must contain at least one number"))
      .matches(
        /[!@#$%^&*(),.?":{}|<>]/,
        t("Password must contain at least one special character")
      )
      .min(8, t("Password must be at least 8 characters long"));

  const getConfirmPasswordValidation = (passwordKey = "password") =>
    string()
      .oneOf([ref(passwordKey), null], t("Parollar bir xil bo'lishi kerak"))
      .required(t("Please confirm your password"));

  return {
    getSelectValidation,
    getNumberValidation,
    getMinNumberValidation,
    getPinflValidation,
    getTinOrPinflValidation,
    getMaxTextValidation,
    getTinValidation,
    getFileListValidation,
    getPhoneNumberValidation,
    getEmailValidation,
    getStringValidation,
    getPasswordValidation,
    getConfirmPasswordValidation,
    getFileValidation,
    getPassportValidation,
    getMinMaxNumberValidation,
    getNumberMaskedValidation,
  };
};

export default useAppValidations;
