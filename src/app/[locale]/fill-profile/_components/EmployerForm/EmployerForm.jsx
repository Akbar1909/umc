// ...existing code...
'use client'
import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { useTranslations } from 'next-intl';
import clsx from 'clsx';
import TextField from '@/components/form-elements/TextField/TextField';
import NumberField from '@/components/form-elements/NumberField/NumberField';
import Textarea from '@/components/form-elements/Textarea/Textarea';
import Select from '@/components/form-elements/Select/Select';
import Button from '@/components/form-elements/Button/Button';

const currentYear = new Date().getFullYear();

const yearOptions = Array.from({ length: currentYear - 1799 }, (_, i) => {
  const y = currentYear - i;
  return { label: String(y), value: y };
});

const schema = yup.object().shape({
  company_name: yup.string().required('Company name is required'),
  business_area: yup.string().required('Business area is required'),
  founded_year: yup
    .number()
    .typeError('Founded year must be a number')
    .integer('Founded year must be an integer')
    .min(1800, 'Enter a valid year')
    .max(currentYear, `Year cannot exceed ${currentYear}`)
    .required('Founded year is required'),
  description: yup.string().max(1000, 'Max 1000 characters').nullable(),
  registration_country: yup.string().required('Registration country is required'),
  budget_preference: yup
    .number()
    .typeError('Budget preference must be a number')
    .min(0, 'Must be 0 or greater')
    .required('Budget preference is required')
});

const EmployerForm = () => {
  const t = useTranslations();
  const {
    control,
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      company_name: '',
      business_area: '',
      founded_year: currentYear,
      description: '',
      registration_country: '',
      budget_preference: ''
    }
  });

  const onSubmit = (data) => {
    console.log('Employer form submit:', data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="w-full">
      <div className="grid gap-4">
        <TextField
          id="company_name"
          label={t('company_name') || 'Company name'}
          placeholder="Acme Ltd."
          wrapperClassName="mb-2"
          error={errors.company_name?.message}
          {...register('company_name')}
        />

        <TextField
          id="business_area"
          label={t('business_area') || 'Business area'}
          placeholder="e.g. Software, Marketing"
          wrapperClassName="mb-2"
          error={errors.business_area?.message}
          {...register('business_area')}
        />

        <Controller
          name="founded_year"
          control={control}
          render={({ field }) => {
            const selected = yearOptions.find((o) => o.value === field.value) || null;
            return (
              <Select
                id="founded_year"
                label={t('founded_year') || 'Founded year'}
                placeholder="Select year"
                wrapperClassName="mb-2"
                error={errors.founded_year?.message}
                options={yearOptions}
                value={selected}
                onChange={(opt) => {
                  // react-select returns option object (or null)
                  field.onChange(opt ? opt.value : null);
                }}
                getOptionLabel={(o) => o.label}
                getOptionValue={(o) => String(o.value)}
                isClearable={false}
                size="medium"
              />
            );
          }}
        />

        <TextField
          id="registration_country"
          label={t('registration_country') || 'Registration country'}
          placeholder="Country"
          wrapperClassName="mb-2"
          error={errors.registration_country?.message}
          {...register('registration_country')}
        />

        <Controller
          name="budget_preference"
          control={control}
          render={({ field }) => (
            <NumberField
              id="budget_preference"
              label={t('budget_preference') || 'Budget preference'}
              placeholder="0"
              wrapperClassName="mb-2"
              error={errors.budget_preference?.message}
              thousandSeparator={true}
              allowNegative={false}
              decimalScale={2}
              {...field}
            />
          )}
        />

        <Textarea
          id="description"
          label={t('description') || 'Description'}
          placeholder="Describe your company"
          wrapperClassName="mb-2"
          error={errors.description?.message}
          maxLength={1000}
          showCount
          {...register('description')}
        />

        <div className="pt-2">
          <Button type="submit" isLoading={isSubmitting} fullWidth>
            {t('submit') || 'Submit'}
          </Button>
        </div>
      </div>
    </form>
  );
};

export default EmployerForm;
// ...existing code...