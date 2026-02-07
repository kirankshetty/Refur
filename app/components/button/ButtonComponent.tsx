import React from "react";
import useStyles from "./styles";

type Props = {
  children: React.ReactNode;
  disabled?: boolean;
  onClick: () => void;
  loading?: boolean;
};

const ButtonComponent: React.FC<Props> = ({
  disabled,
  loading,
  onClick,
  children,
}) => {
  const styles = useStyles(disabled ?? false);
  return (
    <button onClick={onClick} disabled={disabled} style={styles.button}>
      {children}
      {loading && (
        <div className="simple-spinner">
          <span></span>
        </div>
      )}
    </button>
  );
};

export default ButtonComponent;
