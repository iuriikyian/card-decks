import classes from "./LoadingFallback.module.css";

export default function LoadingFallback({ text = "Loading ..." }) {
  return <p className={classes.loading}>{text}</p>;
}
