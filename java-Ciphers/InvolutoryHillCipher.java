import java.util.Scanner;

public class InvolutoryHillCipher {

    static int[][] key = {
        {3, 4},
        {24, 23}
    };

    static boolean isInvolutory() {
        for (int i = 0; i < 2; i++) {
            for (int j = 0; j < 2; j++) {
                int sum = 0;
                for (int k = 0; k < 2; k++) {
                    sum += key[i][k] * key[k][j];
                }
                int expected = (i == j) ? 1 : 0;
                if (sum % 26 != expected) {
                    return false;
                }
            }
        }
        return true;
    }

    static String process(String text) {
        String result = "";
        for (int i = 0; i < text.length(); i += 2) {
            int a = text.charAt(i) - 'A';
            int b = text.charAt(i + 1) - 'A';

            int x = (key[0][0] * a + key[0][1] * b) % 26;
            int y = (key[1][0] * a + key[1][1] * b) % 26;

            result += (char) (x + 'A');
            result += (char) (y + 'A');
        }
        return result;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);

        if (!isInvolutory()) {
            System.out.println("Key is not involutory!");
            return;
        }

        System.out.print("Enter plain text: ");
        String text = sc.nextLine().toUpperCase().replaceAll("[^A-Z]", "");

        if (text.length() % 2 != 0) {
            text += "X";
        }

        String encrypted = process(text);
        String decrypted = process(encrypted);

        System.out.println("Encrypted: " + encrypted);
        System.out.println("Decrypted: " + decrypted);
        sc.close();
    }
}