import User from "../Models/User.js";

export const redeemPoints = async (req, res) => {
  try {
    if (req.user.role !== "citizen") {
      return res.status(403).json({ message: "Only citizens can redeem" });
    }

    const { points } = req.body;
    const user = await User.findById(req.user.id);

    if (user.points < points) {
      return res.status(400).json({ message: "Insufficient points" });
    }

    user.points -= points;
    await user.save();

    res.json({
      message: "Points redeemed successfully",
      remainingPoints: user.points
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMyPoints = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.json({ points: user.points });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};