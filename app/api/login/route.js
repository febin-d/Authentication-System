import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { COOKIE_NAME, cookieOptions, signToken } from "@/lib/auth";
import { formatErrors, loginSchema } from "@/lib/validation";

const INVALID_CREDENTIALS_RESPONSE = {
  errors: { form: "Invalid email or password" },
};

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { errors: { form: "Invalid request payload" } },
      { status: 400 }
    );
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { errors: formatErrors(parsed.error) },
      { status: 400 }
    );
  }

  const { email, password } = parsed.data;

  try {
    await connectDB();

    const user = await User.findOne({ email });
    if (!user) {
      return NextResponse.json(INVALID_CREDENTIALS_RESPONSE, { status: 401 });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return NextResponse.json(INVALID_CREDENTIALS_RESPONSE, { status: 401 });
    }

    const userPayload = {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
    };

    const token = await signToken(userPayload);
    const response = NextResponse.json({ user: userPayload }, { status: 200 });
    response.cookies.set(COOKIE_NAME, token, cookieOptions);
    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { errors: { form: "Something went wrong. Please try again." } },
      { status: 500 }
    );
  }
}
