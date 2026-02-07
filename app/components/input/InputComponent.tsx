import React, { useState } from "react";
import useStyles from "./styles";
import { uploadResume } from "@/app/hooks/apiReq";

type Props = {
  label: string;
  placeholder?: string;
  onChange?: (event: string) => void;
  value?: string;
};

const InputComponent: React.FC<Props> = ({
  label,
  onChange,
  placeholder,
  value,
  ...props
}) => {
  const styles = useStyles();

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onChange && onChange(event.target.value);
  };

  return (
    <div style={styles.container}>
      <label style={styles.label}>{label}</label>
      <input
        style={styles.input}
        type="text"
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        {...props}
      />
      {/* {error && <div style={{ color: "red" }}>{error}</div>} */}
    </div>
  );
};

type FileUploaderProps = {
  label: string;
  onChange?: (event: string) => void;
};
export const FileUploader: React.FC<FileUploaderProps> = ({
  label,
  onChange,
}) => {
  const [file, setFile] = useState<File>();
  const styles = useStyles();

  const handleChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setFile(event.target.files[0]);
      const data = await uploadResume(event.target.files[0]);
      console.log(data);
      if (onChange) {
        onChange(data.fileUrl);
      }
    }
  };
  const onClose = () => {
    setFile(undefined);
  };
  const renderInput = () => (
    <>
      <label htmlFor="resume" style={styles.fileUploader}>
        <p style={styles.uploadText}>
          Drag and drop your resume here, or click to select files to upload.
        </p>
      </label>
      <input
        type="file"
        style={{ display: "none" }}
        id="resume"
        onChange={handleChange}
      />
    </>
  );
  const renderFile = () => (
    <div style={styles.selectedFile}>
      <p style={styles.fileName}>{file?.name}</p>
      <div onClick={onClose} style={styles.cross}>
        x
      </div>
    </div>
  );

  return (
    <div style={styles.container}>
      <label htmlFor="resume" style={styles.label}>
        {label}
      </label>
      {file ? renderFile() : renderInput()}
    </div>
  );
};

export default InputComponent;
