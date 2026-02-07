export const API_BASE_URL ="https://api.refur.app/api";
// export const API_BASE_URL ="http://backend-server-env.eba-axe4mwz2.ap-south-1.elasticbeanstalk.com/api";
export const APIS = {
  uploadResume: "/referral/upload/resume",
  deleteResume: "/referral/delete/resume",
  createApplication: "/referral/link/create",
  verifyReferral: "/referral/link/verify",
  getLinkData: "/product/link",
};

export type GetDataType = {
  product: ProductType;
  user: UserType;
};

interface Organization {
  logo: string;
  name: string;
}

type ProductType = {
  _id: string;
  title: string;
  description: string;
  organization: Organization;
};

type UserType = {
  _id: string;
  name: string;
  email: string;
};
