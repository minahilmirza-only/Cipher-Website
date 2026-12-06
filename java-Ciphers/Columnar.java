import java.util.Scanner;

public class Columnar {

    public static String encrypt(String message, String key) {
        if (message == null || message.isEmpty()) {
            throw new IllegalArgumentException("Message cannot be empty.");
        }
        if (key == null || key.trim().isEmpty()) {
            throw new IllegalArgumentException("Keyword cannot be empty.");
        }

        String cleanKey = key.trim().toUpperCase();
        int cols = cleanKey.length();
        int rows = (int) Math.ceil((double) message.length() / cols);

        StringBuilder padded = new StringBuilder(message);
        while (padded.length() < rows * cols) {
            padded.append('_');
        }

        int[] rank = getRanks(cleanKey);
        char[][] grid = new char[rows][cols];
        int k = 0;
        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                grid[r][c] = padded.charAt(k++);
            }
        }

        StringBuilder encrypted = new StringBuilder();
        for (int n = 1; n <= cols; n++) {
            for (int c = 0; c < cols; c++) {
                if (rank[c] == n) {
                    for (int r = 0; r < rows; r++) {
                        encrypted.append(grid[r][c]);
                    }
                }
            }
        }
        return encrypted.toString();
    }

    public static String decrypt(String ciphertext, String key) {
        if (ciphertext == null || ciphertext.isEmpty()) {
            throw new IllegalArgumentException("Ciphertext cannot be empty.");
        }
        if (key == null || key.trim().isEmpty()) {
            throw new IllegalArgumentException("Keyword cannot be empty.");
        }

        String cleanKey = key.trim().toUpperCase();
        int cols = cleanKey.length();
        if (ciphertext.length() % cols != 0) {
            throw new IllegalArgumentException("Ciphertext length must be a multiple of key length.");
        }

        int rows = ciphertext.length() / cols;
        int[] rank = getRanks(cleanKey);
        char[][] grid = new char[rows][cols];

        int p = 0;
        for (int n = 1; n <= cols; n++) {
            for (int c = 0; c < cols; c++) {
                if (rank[c] == n) {
                    for (int r = 0; r < rows; r++) {
                        grid[r][c] = ciphertext.charAt(p++);
                    }
                }
            }
        }

        StringBuilder decrypted = new StringBuilder();
        for (int r = 0; r < rows; r++) {
            for (int c = 0; c < cols; c++) {
                decrypted.append(grid[r][c]);
            }
        }

        while (decrypted.length() > 0 && decrypted.charAt(decrypted.length() - 1) == '_') {
            decrypted.deleteCharAt(decrypted.length() - 1);
        }
        return decrypted.toString();
    }

    private static int[] getRanks(String key) {
        int cols = key.length();
        int[] rank = new int[cols];
        for (int i = 0; i < cols; i++) {
            rank[i] = 1;
            for (int j = 0; j < cols; j++) {
                if (key.charAt(j) < key.charAt(i) || (key.charAt(j) == key.charAt(i) && j < i)) {
                    rank[i]++;
                }
            }
        }
        return rank;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        System.out.print("Enter message: ");
        String message = sc.nextLine();

        System.out.print("Enter keyword: ");
        String key = sc.nextLine().trim();

        String encrypted = encrypt(message, key);
        String decrypted = decrypt(encrypted, key);

        System.out.println("Encrypted: " + encrypted);
        System.out.println("Decrypted: " + decrypted);

        sc.close();
    }
}