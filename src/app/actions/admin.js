"use server";

import { prisma } from "@/lib/db";
import { auth } from "@/auth";
import { revalidateTag, revalidatePath } from "next/cache";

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

    revalidateTag('products', 'max');
    revalidateTag('homepage', 'max');
    revalidateTag('catalog', 'max');
    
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
      const existingVariants = await prisma.productVariant.findMany({ where: { productId: id } });
      const incomingSkus = variantsData.map(v => v.sku);
      
      // Separate creates and updates
      const variantsToCreate = [];
      const variantsToUpdate = [];
      
      for (const variant of variantsData) {
        const existing = existingVariants.find(v => v.sku === variant.sku);
        if (existing) {
          variantsToUpdate.push({ where: { id: existing.id }, data: variant });
        } else {
          variantsToCreate.push(variant);
        }
      }

      // Handle removed variants safely
      const removedVariants = existingVariants.filter(v => !incomingSkus.includes(v.sku));
      
      // We process these one by one
      for (const rv of removedVariants) {
        try {
          await prisma.productVariant.delete({ where: { id: rv.id } });
        } catch (e) {
          // If it fails (e.g. linked to order), zero out inventory to 'remove' it from sale
          await prisma.productVariant.update({ where: { id: rv.id }, data: { inventoryCount: 0 } });
        }
      }
      
      dataToUpdate.variants = {
        create: variantsToCreate,
        update: variantsToUpdate
      };
    }

    await prisma.product.update({
      where: { id },
      data: dataToUpdate
    });

    revalidateTag('products', 'max');
    revalidateTag('homepage', 'max');
    revalidateTag('catalog', 'max');
    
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

    // Check if the product exists in any orders to prevent breaking order history
    const orderItemsCount = await prisma.orderItem.count({
      where: { productId: id }
    });

    if (orderItemsCount > 0) {
      return { error: "Cannot delete product because it has already been ordered by customers. Please set its inventory to 0 to remove it from sale." };
    }

    // Since onDelete: Cascade is not set in Prisma schema, manually delete dependent entities
    await prisma.$transaction([
      prisma.review.deleteMany({ where: { productId: id } }),
      prisma.cartItem.deleteMany({ where: { productId: id } }),
      prisma.wishlistItem.deleteMany({ where: { productId: id } }),
      prisma.productVariant.deleteMany({ where: { productId: id } }),
      prisma.product.delete({ where: { id } })
    ]);

    revalidateTag('products', 'max');
    revalidateTag('homepage', 'max');
    revalidateTag('catalog', 'max');
    return { success: true };
  } catch (error) {
    console.error("Error deleting product:", error);
    return { error: "Failed to delete product due to database constraints." };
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

    revalidateTag('categories', 'max');
    revalidateTag('homepage', 'max');
    revalidateTag('catalog', 'max');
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

    revalidateTag('categories', 'max');
    revalidateTag('homepage', 'max');
    revalidateTag('catalog', 'max');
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

    revalidateTag('categories', 'max');
    revalidateTag('homepage', 'max');
    revalidateTag('catalog', 'max');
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

    const existingOrder = await prisma.order.findUnique({
      where: { id: orderId },
      include: { orderItems: true }
    });

    if (!existingOrder) return { error: "Order not found" };

    const isCancelling = newStatus === 'CANCELLED' && existingOrder.status !== 'CANCELLED';
    const isUncancelling = newStatus !== 'CANCELLED' && existingOrder.status === 'CANCELLED';

    const updatedOrder = await prisma.$transaction(async (tx) => {
      // Failsafe: Restore or Re-lock inventory
      if (isCancelling || isUncancelling) {
        for (const item of existingOrder.orderItems) {
          const adjustment = isCancelling 
            ? { increment: item.quantity } 
            : { decrement: item.quantity };

          if (item.variantId) {
            await tx.productVariant.update({ where: { id: item.variantId }, data: { inventoryCount: adjustment }});
          } else {
            await tx.product.update({ where: { id: item.productId }, data: { inventoryCount: adjustment }});
          }
        }
      }

      return await tx.order.update({
        where: { id: orderId },
        data: { status: newStatus },
        include: { user: true }
      });
    });

    // Purge cache if inventory was changed
    if (isCancelling || isUncancelling) {
      revalidateTag('catalog', 'max');
      revalidateTag('products', 'max');
    }

    revalidatePath('/admin/orders');
    revalidatePath('/account');

    // Send Status Update Email
    if (updatedOrder.user?.email) {
      const { sendEmail } = await import('@/lib/mail');
      const { getOrderStatusUpdateHtml } = await import('@/lib/emailTemplates');
      
      sendEmail({
        to: updatedOrder.user.email,
        subject: `Order Update #${updatedOrder.id.slice(-8).toUpperCase()} - Ashley's`,
        html: getOrderStatusUpdateHtml(updatedOrder, newStatus)
      }).catch(err => console.error("Failed to send status update email:", err));
    }

    return { success: true };
  } catch (error) {
    console.error("Error updating order status:", error);
    return { error: "Failed to update order status." };
  }
}

// STOREFRONT SETTINGS (Banners & Sections)
export async function seedHomepageSections() {
  try {
    const count = await prisma.homepageSection.count();
    
    if (count === 0) {
      await prisma.homepageSection.createMany({
        data: [
          { type: 'HERO', order: 1, isVisible: true },
          { type: 'FEATURED', title: 'Featured Items', order: 2, isVisible: true },
          { type: 'TOP_SELLING', title: 'Top Selling', order: 3, isVisible: true },
          { type: 'NEW_ARRIVALS', title: 'New Arrivals', order: 4, isVisible: true },
        ]
      });
    }
  } catch (error) {
    console.error("Failed to seed homepage sections:", error);
  }
}

export async function manageBanner(formData, bannerId = null) {
  try {
    const session = await auth();
    if (!session?.user?.email) return { error: "Unauthorized" };
    const dbUser = await prisma.user.findUnique({ where: { email: session.user.email }, select: { role: true }});
    if (!dbUser || dbUser.role !== "ADMIN") return { error: "Unauthorized" };

    const imageUrl = formData.get("imageUrl");
    const mobileImageUrl = formData.get("mobileImageUrl") || null;
    const linkUrl = formData.get("linkUrl") || null;
    const isActive = formData.get("isActive") === "on" || formData.get("isActive") === "true";

    if (!imageUrl) return { error: "Desktop image is required." };

    if (bannerId) {
      await prisma.banner.update({
        where: { id: bannerId },
        data: { imageUrl, mobileImageUrl, linkUrl, isActive }
      });
    } else {
      // Find max order
      const last = await prisma.banner.findFirst({ orderBy: { order: 'desc' }});
      await prisma.banner.create({
        data: { 
          imageUrl, 
          mobileImageUrl, 
          linkUrl, 
          isActive,
          order: last ? last.order + 1 : 1
        }
      });
    }
    
    revalidateTag('homepage', 'max');
    revalidateTag('banners', 'max');
    revalidateTag('categories', 'max');
    revalidateTag('products', 'max');
    return { success: true };
  } catch (error) {
    console.error("Error managing banner:", error);
    return { error: "Failed to save banner." };
  }
}

export async function deleteBanner(id) {
  try {
    const session = await auth();
    if (!session?.user?.email) return { error: "Unauthorized" };
    const dbUser = await prisma.user.findUnique({ where: { email: session.user.email }, select: { role: true }});
    if (!dbUser || dbUser.role !== "ADMIN") return { error: "Unauthorized" };

    await prisma.banner.delete({ where: { id } });
    revalidateTag('homepage', 'max');
    revalidateTag('banners', 'max');
    revalidateTag('categories', 'max');
    revalidateTag('products', 'max');
    return { success: true };
  } catch (error) {
    return { error: "Failed to delete banner." };
  }
}

export async function reorderBanners(orderedIds) {
  try {
    const session = await auth();
    if (!session?.user?.email) return { error: "Unauthorized" };
    const dbUser = await prisma.user.findUnique({ where: { email: session.user.email }, select: { role: true }});
    if (!dbUser || dbUser.role !== "ADMIN") return { error: "Unauthorized" };

    for (let i = 0; i < orderedIds.length; i++) {
      await prisma.banner.update({
        where: { id: orderedIds[i] },
        data: { order: i + 1 }
      });
    }

    revalidateTag('homepage', 'max');
    revalidateTag('banners', 'max');
    revalidateTag('categories', 'max');
    revalidateTag('products', 'max');
    return { success: true };
  } catch (error) {
    return { error: "Failed to reorder banners." };
  }
}

export async function updateSectionConfig(sectionId, config) {
  try {
    const session = await auth();
    if (!session?.user?.email) return { error: "Unauthorized" };
    const dbUser = await prisma.user.findUnique({ where: { email: session.user.email }, select: { role: true }});
    if (!dbUser || dbUser.role !== "ADMIN") return { error: "Unauthorized" };

    await prisma.homepageSection.update({
      where: { id: sectionId },
      data: { config }
    });

    revalidateTag('homepage', 'max');
    revalidateTag('banners', 'max');
    revalidateTag('categories', 'max');
    revalidateTag('products', 'max');
    return { success: true };
  } catch (error) {
    return { error: "Failed to update config." };
  }
}

export async function updateHomepageLayout(sections) {
  try {
    const session = await auth();
    if (!session?.user?.email) return { error: "Unauthorized" };
    const dbUser = await prisma.user.findUnique({ where: { email: session.user.email }, select: { role: true }});
    if (!dbUser || dbUser.role !== "ADMIN") return { error: "Unauthorized" };

    // Bulk update
    await prisma.$transaction(
      sections.map((s, i) => 
        prisma.homepageSection.update({
          where: { id: s.id },
          data: { order: i + 1, isVisible: s.isVisible, title: s.title || null }
        })
      )
    );

    revalidateTag('homepage', 'max');
    revalidateTag('banners', 'max');
    revalidateTag('categories', 'max');
    revalidateTag('products', 'max');
    return { success: true };
  } catch (error) {
    console.error(error);
    return { error: "Failed to update layout." };
  }
}

export async function addCategorySection(categoryId) {
  try {
    const session = await auth();
    if (!session?.user?.email) return { error: "Unauthorized" };
    const dbUser = await prisma.user.findUnique({ where: { email: session.user.email }, select: { role: true }});
    if (!dbUser || dbUser.role !== "ADMIN") return { error: "Unauthorized" };

    const last = await prisma.homepageSection.findFirst({ orderBy: { order: 'desc' }});
    
    await prisma.homepageSection.create({
      data: {
        type: 'CATEGORY_ROW',
        categoryId,
        order: last ? last.order + 1 : 1,
        isVisible: true
      }
    });

    revalidateTag('homepage', 'max');
    revalidateTag('banners', 'max');
    revalidateTag('categories', 'max');
    revalidateTag('products', 'max');
    return { success: true };
  } catch (error) {
    return { error: "Failed to add category row." };
  }
}

export async function deleteSection(sectionId) {
  try {
    const session = await auth();
    if (!session?.user?.email) return { error: "Unauthorized" };
    const dbUser = await prisma.user.findUnique({ where: { email: session.user.email }, select: { role: true }});
    if (!dbUser || dbUser.role !== "ADMIN") return { error: "Unauthorized" };

    await prisma.homepageSection.delete({ where: { id: sectionId }});
    revalidateTag('homepage', 'max');
    revalidateTag('banners', 'max');
    revalidateTag('categories', 'max');
    revalidateTag('products', 'max');
    return { success: true };
  } catch (error) {
    return { error: "Failed to delete section." };
  }
}
