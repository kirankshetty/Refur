import React from "react";
import useStyles from "./styles";
import { GetDataType } from "@/app/config/config";
import Image from "next/image";

type Props = {
  data?: GetDataType;
};

const ProductInfo: React.FC<Props> = ({ data }) => {
  const styles = useStyles();
  if (!data) return null;
  return (
    <div style={styles.container}>
      <div style={styles.body}>
        <Image
          src={data?.product?.organization?.logo}
          width={100}
          alt="logo"
          height={100}
          style={styles.image}
        />
        <div>
          <h1 style={styles.title}>{data?.product?.title}</h1>
          <h3 style={styles.organization}>{data?.product.organization.name}</h3>
          <p style={styles.user}>Referred By : {data?.user.name}</p>
        </div>
      </div>
    </div>
  );
};

export default ProductInfo;
