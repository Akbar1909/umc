export type ProfileType = "Employer" | "Blogger" | "Freelancer";

export type EmployerFormValues = {
  email?: string;
  mainPhoneNumber?: string;
  company_name?: string;
  business_area?: string;
  founded_year?: string | number;
  registration_country?: string;
  description?: string;
  budget_preference?: string;
};

export type BloggerFormValues = {
  email: string;
  mainPhoneNumber: string;
  instagram_url: string;
  followers_count: any;
  average_reach: any;
  placement_price: any;
  category: any;
  audience_geo: string;
  about_channel: string;
  about_self: string;
};

export type ProfileFormHandle = {
  submit: () => void;
  reset: () => void;
};
