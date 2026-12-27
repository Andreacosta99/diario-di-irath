declare module "*.css";
declare module "*.jpg";
declare module "*.png";
declare module "*.webp";
declare module "*.pdf" {
  const src: string;
  export default src;
}
