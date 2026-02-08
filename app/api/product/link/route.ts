import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const link = searchParams.get("link");

    if (!link) {
      return NextResponse.json({ error: "Link is required" }, { status: 400 });
    }

    const url = new URL(link);
    const pathParts = url.pathname.split("/").filter(Boolean);
    const encodedProductId = pathParts[pathParts.length - 1];
    const encodedUserId = url.searchParams.get("ref");

    if (!encodedProductId) {
      return NextResponse.json(
        { error: "Product ID not found in link" },
        { status: 400 }
      );
    }

    const productId = Buffer.from(encodedProductId, "base64").toString("utf-8");

    if (!ObjectId.isValid(productId)) {
      return NextResponse.json(
        { error: "Invalid product ID" },
        { status: 400 }
      );
    }

    const { db } = await connectToDatabase();

    const product = await db.collection("products").findOne(
      { _id: new ObjectId(productId) },
      {
        projection: {
          title: 1,
          description: 1,
          organization: 1,
          referralAmount: 1,
          bonusAmount: 1,
          additionalInfo: 1,
          tags: 1,
        },
      }
    );

    if (!product) {
      return NextResponse.json(
        { error: "Product not found" },
        { status: 404 }
      );
    }

    const organization = await db
      .collection("organizations")
      .findOne({ _id: new ObjectId(product.organization as string) });

    let user = null;
    if (encodedUserId) {
      const userId = Buffer.from(encodedUserId, "base64").toString("utf-8");
      if (!ObjectId.isValid(userId)) {
        return NextResponse.json(
          { error: "Invalid user ID" },
          { status: 400 }
        );
      }
      user = await db.collection("users").findOne(
        { _id: new ObjectId(userId) },
        { projection: { name: 1, email: 1 } }
      );
    }

    return NextResponse.json({
      product: {
        ...product,
        organization: organization
          ? { logo: organization.logo, name: organization.name }
          : { logo: "", name: "" },
      },
      user: user || { _id: "", name: "", email: "" },
    });
  } catch (error: any) {
    console.error("Error fetching link data:", error);
    return NextResponse.json(
      { error: "Failed to fetch data" },
      { status: 500 }
    );
  }
}
