"use server";

import { prisma } from "@/lib/db";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";

export async function addProduct(formData) {
  try {
    const session = await auth();
    if (!session?.user?.email) {
      return { error: "Unauthorized" };
    }

    const dbUser = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { role: true }
    });

    if (!dbUser || dbUser.role !== "ADMIN") {
      return { error: "Unauthorized" };
    }

    const name = formData.get("name");
    const description = formData.get("description");
    const price = parseInt(formData.get("price"));
    const compareAtPrice = formData.get("compareAtPrice") ? parseInt(formData.get("compareAtPrice")) : null;
    let categoryId = formData.get("categoryId");
    const newCategoryName = formData.get("newCategoryName");
    const imageUrl = formData.get("imageUrl"); 
    const isFeatured = formData.get("isFeatured") === "on";
    const specificationsRaw = formData.get("specifications");
    const weight = parseFloat(formData.get("weight") || "0");
    const option1Name = formData.get("option1Name") || null;
    const option2Name = formData.get("option2Name") || null;
    const option3Name = formData.get("option3Name") || null;
    const inventoryCount = formData.get("inventoryCount") ? parseInt(formData.get("inventoryCount")) : 10;

    if (!name || !price || !imageUrl) {
      return { error: "Missing required fields" };
    }

    if (categoryId === "create-new" && newCategoryName) {
      // Create the new category first
      const catSlug = newCategoryName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      const newCat = await prisma.category.create({
        data: { name: newCategoryName, slug: catSlug }
      });
      categoryId = newCat.id;
    }

    if (!categoryId || categoryId === "create-new") {
      return { error: "Invalid category selection" };
    }

    // Generate slug from name
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') + '-' + Date.now().toString().slice(-4);
    
    let specifications = null;
    if (specificationsRaw) {
      try {
        specifications = JSON.parse(specificationsRaw);
      } catch (e) {
        console.error("Failed to parse specifications", e);
      }
    }

    const variantsRaw = formData.get("variants");
    let variantsData = [];
    if (variantsRaw) {
      try {
        const parsed = JSON.parse(variantsRaw);
        variantsData = parsed.map((v, i) => ({
          sku: v.sku || `${slug.slice(0, 8)}-${Date.now().toString().slice(-4)}-${i}`,
          option1Value: v.option1Value || null,
          option2Value: v.option2Value || null,
          option3Value: v.option3Value || null,
          price: v.price ? parseInt(v.price) : null,
          compareAtPrice: v.compareAtPrice ? parseInt(v.compareAtPrice) : null,
          weight: v.weight ? parseFloat(v.weight) : null,
          imageUrl: v.imageUrl || null,
          inventoryCount: v.inventoryCount !== undefined ? parseInt(v.inventoryCount) : 10
        }));
      } catch (e) {
        console.error("Failed to parse variants", e);
      }
    }

    const imagesRaw = formData.get("images");
    let images = [];
    if (imagesRaw) {
      try {
        images = JSON.parse(imagesRaw);
      } catch (e) {}
    }

    await prisma.product.create({
      data: {
        name,
        slug,
        description,
        price,
        compareAtPrice,
        inventoryCount,
        imageUrl,
        images,
        isFeatured,
        categoryId,
        specifications,
        weight,
        option1Name,
        option2Name,
        option3Name,
        ...(variantsData.length > 0 && {
          variants: {
            create: variantsData
          }
        })
      }
    });

    revalidatePath("/admin/products");
    revalidatePath("/");
    revalidatePath("/products");
    
    return { success: true };
  } catch (error) {
    console.error("Error adding product:", error);
    return { error: "Failed to add product. Slug might already exist." };
  }
}

export async function updateProduct(id, formData) {
  try {
    const session = await auth();
    if (!session?.user?.email) return { error: "Unauthorized" };

    const dbUser = await prisma.user.findUnique({ where: { email: session.user.email }, select: { role: true } });
    if (!dbUser || dbUser.role !== "ADMIN") return { error: "Unauthorized" };

    const name = formData.get("name");
    const description = formData.get("description");
    const price = parseInt(formData.get("price"));
    const compareAtPrice = formData.get("compareAtPrice") ? parseInt(formData.get("compareAtPrice")) : null;
    let categoryId = formData.get("categoryId");
    const newCategoryName = formData.get("newCategoryName");
    const imageUrl = formData.get("imageUrl"); 
    const isFeatured = formData.get("isFeatured") === "on";
    const specificationsRaw = formData.get("specifications");
    const weight = parseFloat(formData.get("weight") || "0");
    const option1Name = formData.get("option1Name") || null;
    const option2Name = formData.get("option2Name") || null;
    const option3Name = formData.get("option3Name") || null;
    const inventoryCount = formData.get("inventoryCount") ? parseInt(formData.get("inventoryCount")) : 10;

    if (!name || !price) {
      return { error: "Name and Price are required" };
    }

    if (categoryId === "create-new" && newCategoryName) {
      const catSlug = newCategoryName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
      const newCat = await prisma.category.create({ data: { name: newCategoryName, slug: catSlug } });
      categoryId = newCat.id;
    }

    let specifications = null;
    if (specificationsRaw) {
      try {
        specifications = JSON.parse(specificationsRaw);
      } catch (e) {}
    }

    const variantsRaw = formData.get("variants");
    let variantsData = [];
    if (variantsRaw) {
      try {
        const parsed = JSON.parse(variantsRaw);
        variantsData = parsed.map((v, i) => ({
          sku: v.sku || `${id.slice(-4)}-${Date.now().toString().slice(-4)}-${i}`,
          option1Value: v.option1Value || null,
          option2Value: v.option2Value || null,
          option3Value: v.option3Value || null,
          price: v.price ? parseInt(v.price) : null,
          compareAtPrice: v.compareAtPrice ? parseInt(v.compareAtPrice) : null,
          weight: v.weight ? parseFloat(v.weight) : null,
          imageUrl: v.imageUrl || null,
          inventoryCount: v.inventoryCount !== undefined ? parseInt(v.inventoryCount) : 10
        }));
      } catch (e) {}
    }

    const imagesRaw = formData.get("images");
    let images = [];
    if (imagesRaw) {
      try {
        images = JSON.parse(imagesRaw);
      } catch (e) {}
    }

    const dataToUpdate = {
      name,
      description,
      price,
      compareAtPrice,
      inventoryCount,
      isFeatured,
      categoryId,
      weight,
      option1Name,
      option2Name,
      option3Name,
      ...(images.length > 0 && { images }),
      ...(specifications && { specifications })
    };

    if (imageUrl) {
      dataToUpdate.imageUrl = imageUrl;
    }

    if (imagesRaw && images.length === 0) {
       dataToUpdate.images = [];
    }

    if (variantsRaw) {
      // For a simple admin implementation, we delete existing variants and recreate them.
      // Note: In production, this might fail if variants are linked to existing orders without Cascade delete.
      try {
        await prisma.productVariant.deleteMany({ where: { productId: id } });
        dataToUpdate.variants = { create: variantsData };
      } catch(e) {
        console.error("Could not delete existing variants", e);
      }
    }

    await prisma.product.update({
      where: { id },
      data: dataToUpdate
    });

    revalidatePath("/admin/products");
    revalidatePath("/");
    revalidatePath(`/products`);
    
    return { success: true };
  } catch (error) {
    console.error("Error updating product:", error);
    return { error: "Failed to update product." };
  }
}

export async function deleteProduct(id) {
  try {
    const session = await auth();
    if (!session?.user?.email) return { error: "Unauthorized" };

    const dbUser = await prisma.user.findUnique({ where: { email: session.user.email }, select: { role: true } });
    if (!dbUser || dbUser.role !== "ADMIN") return { error: "Unauthorized" };

    await prisma.product.delete({
      where: { id }
    });

    revalidatePath("/admin/products");
    revalidatePath("/");
    revalidatePath("/products");
    return { success: true };
  } catch (error) {
    console.error("Error deleting product:", error);
    return { error: "Failed to delete product." };
  }
}

export async function createCategory(formData) {
  try {
    const session = await auth();
    if (!session?.user?.email) return { error: "Unauthorized" };
    
    const dbUser = await prisma.user.findUnique({ where: { email: session.user.email }, select: { role: true }});
    if (!dbUser || dbUser.role !== "ADMIN") return { error: "Unauthorized" };

    const name = formData.get("name");
    const imageUrl = formData.get("imageUrl") || null;
    if (!name) return { error: "Category name is required" };

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    await prisma.category.create({
      data: { name, slug, imageUrl }
    });

    revalidatePath("/admin/categories");
    revalidatePath("/admin/products");
    return { success: true };
  } catch (error) {
    console.error("Error creating category:", error);
    return { error: "Failed to create category. Name might already exist." };
  }
}

export async function updateCategory(id, formData) {
  try {
    const session = await auth();
    if (!session?.user?.email) return { error: "Unauthorized" };
    
    const dbUser = await prisma.user.findUnique({ where: { email: session.user.email }, select: { role: true }});
    if (!dbUser || dbUser.role !== "ADMIN") return { error: "Unauthorized" };

    const name = formData.get("name");
    const imageUrl = formData.get("imageUrl") || null;
    if (!name) return { error: "Category name is required" };

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    await prisma.category.update({
      where: { id },
      data: { name, slug, imageUrl }
    });

    revalidatePath("/admin/categories");
    revalidatePath("/admin/products");
    return { success: true };
  } catch (error) {
    console.error("Error updating category:", error);
    return { error: "Failed to update category. Name might already exist." };
  }
}

export async function deleteCategory(id) {
  try {
    const session = await auth();
    if (!session?.user?.email) return { error: "Unauthorized" };
    
    const dbUser = await prisma.user.findUnique({ where: { email: session.user.email }, select: { role: true }});
    if (!dbUser || dbUser.role !== "ADMIN") return { error: "Unauthorized" };

    // Check if category has products
    const category = await prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { products: true } } }
    });

    if (category?._count?.products > 0) {
      return { error: "Cannot delete category because it has active products." };
    }

    await prisma.category.delete({
      where: { id }
    });

    revalidatePath("/admin/categories");
    revalidatePath("/admin/products");
    return { success: true };
  } catch (error) {
    console.error("Error deleting category:", error);
    return { error: "Failed to delete category." };
  }
}

export async function updateOrderStatus(orderId, newStatus) {
  try {
    const session = await auth();
    if (!session?.user?.email) return { error: "Unauthorized" };
    
    const dbUser = await prisma.user.findUnique({ where: { email: session.user.email }, select: { role: true }});
    if (!dbUser || dbUser.role !== "ADMIN") return { error: "Unauthorized" };

    if (!orderId || !newStatus) return { error: "Missing required fields" };

    await prisma.order.update({
      where: { id: orderId },
      data: { status: newStatus }
    });

    revalidatePath("/admin/orders");
    return { success: true };
  } catch (error) {
    console.error("Error updating order status:", error);
    return { error: "Failed to update order status." };
  }
}

