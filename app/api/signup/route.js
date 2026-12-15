import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { COOKIE_NAME, cookieOptions, signToken } from "@/lib/auth";
import { formatErrors, signupSchema } from "@/lib/validation";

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

  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { errors: formatErrors(parsed.error) },
      { status: 400 }
    );
  }

  const { name, email, password } = parsed.data;

  try {
    await connectDB();

    const existingUser = await User.findOne({ email }).lean();
    if (existingUser) {
      return NextResponse.json(
        { errors: { email: "Email already registered" } },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    const userPayload = {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
    };

    const token = await signToken(userPayload);
    const response = NextResponse.json({ user: userPayload }, { status: 201 });
    response.cookies.set(COOKIE_NAME, token, cookieOptions);
    return response;
  } catch (error) {
    if (error?.code === 11000) {
      return NextResponse.json(
        { errors: { email: "Email already registered" } },
        { status: 409 }
      );
    }

    console.error("Signup error:", error);
    return NextResponse.json(
      { errors: { form: "Something went wrong. Please try again." } },
      { status: 500 }
    );
  }
}
